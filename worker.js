export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/refresh" && request.method === "GET") {
      const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Обновление приложения</title><p style="font:16px -apple-system;padding:24px">Обновляем приложение…</p><script>(async()=>{try{const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(r=>r.unregister()));if("caches"in window){const keys=await caches.keys();await Promise.all(keys.map(k=>caches.delete(k)));}}catch(e){}location.replace("/?refresh="+Date.now())})()</script>`;
      return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }

    if (url.pathname === "/api/ocr") {
      if (request.method !== "POST") {
        return Response.json(
          { error: "Поддерживается только POST." },
          { status: 405 }
        );
      }

      const apiKey = env.YANDEX_API_KEY;
      const folderId = env.YANDEX_FOLDER_ID;

      if (!apiKey || !folderId) {
        return Response.json(
          { error: "Не настроены секреты YANDEX_API_KEY и YANDEX_FOLDER_ID в Cloudflare." },
          { status: 503 }
        );
      }

      try {
        const body = await request.json();
        const { imageBase64, mimeType } = body || {};

        if (
          typeof imageBase64 !== "string" ||
          !imageBase64 ||
          imageBase64.length > 5600000
        ) {
          return Response.json(
            { error: "Фотография отсутствует или слишком большая." },
            { status: 413 }
          );
        }

        if (!["JPEG", "PNG"].includes(mimeType)) {
          return Response.json(
            { error: "Поддерживаются только JPEG и PNG." },
            { status: 400 }
          );
        }

        const upstream = await fetch(
          "https://ai.api.cloud.yandex.net/ocr/v1/recognizeText",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Api-Key ${apiKey}`,
              "x-folder-id": folderId
            },
            body: JSON.stringify({
              mimeType,
              languageCodes: ["ru", "en"],
              model: "page",
              content: imageBase64
            })
          }
        );

        const result = await upstream.json().catch(() => ({}));

        if (!upstream.ok) {
          return Response.json(
            {
              error: result?.message ||
                `Yandex Vision OCR вернул ошибку ${upstream.status}.`
            },
            { status: upstream.status }
          );
        }

        return Response.json(result, {
          headers: { "Cache-Control": "no-store" }
        });
      } catch {
        return Response.json(
          { error: "Не удалось обработать запрос облачного распознавания." },
          { status: 500 }
        );
      }
    }

    const asset = await env.ASSETS.fetch(request);
    if (!asset.ok || request.method !== "GET") return asset;

    const rewrites = {
      "/index.html": [
        ['href="icons/icon-192.png"', 'href="icon-192.png"'],
        ['src="js/jszip.min.js"', 'src="jszip.min.js"']
      ],
      "/app.js": [
        ["templates/cash_template.docx", "./cash_template.docx"],
        ["templates/domclick_template.docx", "./domclick_template.docx"]
      ],
      "/manifest.webmanifest": [
        ["icons/icon-192.png", "icon-192.png"],
        ["icons/icon-512.png", "icon-512.png"]
      ],
      "/sw.js": [
        ["realty-contract-v14-adress-fix", "realty-contract-v16-js-syntax-fix"],
        ["realty-contract-v15-cloudflare-paths", "realty-contract-v16-js-syntax-fix"],
        ["./js/jszip.min.js", "./jszip.min.js"],
        ["./templates/cash_template.docx", "./cash_template.docx"],
        ["./templates/domclick_template.docx", "./domclick_template.docx"],
        ["./icons/icon-192.png", "./icon-192.png"],
        ["./icons/icon-512.png", "./icon-512.png"]
      ]
    };

    const replacements = rewrites[url.pathname];
    if (!replacements && url.pathname !== "/app.js") return asset;

    let body = await asset.text();
    for (const [from, to] of (replacements || [])) body = body.replaceAll(from, to);

    // Repair OCR parser by stable section boundaries, not fragile full-text matching.
    if (url.pathname === "/app.js") {
      const fioStart = body.indexOf("let surname = personValueNearLabel(");
      const fioEnd = body.indexOf("// Дата рождения:", fioStart);
      if (fioStart >= 0 && fioEnd > fioStart) {
        const fioBlock = String.raw`let surname = personValueNearLabel(/^фамилия\s*[:№-]?\s*/i);
  let name = personValueNearLabel(/^имя\s*[:№-]?\s*/i);
  const patronymic = personValueNearLabel(/^отчество\s*[:№-]?\s*/i);

  // OCR иногда склеивает фамилию и имя в строку после подписи «Фамилия».
  if (surname && !name && patronymic) {
    const tokens = tidyPerson(surname).split(/\s+/).filter(Boolean);
    if (tokens.length >= 2) {
      surname = tokens.shift();
      name = tokens.join(' ');
    }
  }

  // Имя без подписи «Имя» часто находится отдельной строкой между фамилией и отчеством.
  if (!name && surname && patronymic) {
    const surnameIndex = lines.findIndex(x => tidyPerson(x) === tidyPerson(surname));
    const patronymicIndex = lines.findIndex((x,i) => i > surnameIndex && /^отчество\b/i.test(x));
    if (surnameIndex >= 0 && patronymicIndex > surnameIndex) {
      const middle = lines.slice(surnameIndex + 1, patronymicIndex).map(tidyPerson)
        .filter(x => x.length > 1 && !/^(ФАМИЛИЯ|ИМЯ|ОТЧЕСТВО|ПОЛ|ДАТА|МЕСТО)$/i.test(x));
      if (middle.length === 1) name = middle[0];
    }
  }
  const parts = [surname, name, patronymic].map(tidyPerson);
  if (parts.every(x => x.length > 1)) {
    add('Фамилия, имя, отчество', prefix + 'name', parts.join(' '));
  } else {
    const fio = tidyPerson(labelledValue(lines, /^(?:ф\.?\s*и\.?\s*о\.?|фио)\s*[:№-]?\s*/i));
    if (fio.split(' ').length === 3 && fio.length > 8) add('Фамилия, имя, отчество', prefix + 'name', fio, 'medium');
  }

  `;
        body = body.slice(0, fioStart) + fioBlock + body.slice(fioEnd);
      }

      const issuerStart = body.indexOf("// Орган выдачи:");
      const issuerEnd = body.indexOf("// Адрес регистрации:", issuerStart);
      if (issuerStart >= 0 && issuerEnd > issuerStart) {
        const issuerBlock = String.raw`// Орган выдачи: начинаем с названия ведомства, отсекая предшествующий OCR-шум.
   const issuerMarker = /(?:УМВД|ГУ\s*МВД|МВД\s+РОССИИ|УФМС|ОТДЕЛОМ\s+УФМС|ОТДЕЛЕНИЕМ\s+УФМС)/i;
   let issuer = '';
   const issuerStartLine = lines.findIndex(x => issuerMarker.test(x));
   if (issuerStartLine >= 0) {
     const firstLine = lines[issuerStartLine];
     const markerMatch = firstLine.match(issuerMarker);
     const parts = markerMatch ? [firstLine.slice(markerMatch.index).trim()] : [];
     for (let j = issuerStartLine + 1; j < Math.min(lines.length, issuerStartLine + 3); j++) {
       const next = lines[j].trim();
       if (/^(ОБЛАСТИ|КРАЯ|РЕСПУБЛИКИ)$/i.test(next)) parts.push(next);
       else break;
     }
     issuer = parts.join(' ').replace(/\s+/g,' ').trim();
   }
   if (issuer.length > 8) add('Кем выдан паспорт',prefix+'passport_issuer',issuer);

  `;
        body = body.slice(0, issuerStart) + issuerBlock + body.slice(issuerEnd);
      }
    }

    const headers = new Headers(asset.headers);
    headers.delete("Content-Length");
    headers.delete("Content-Encoding");
    headers.delete("Content-MD5");
    headers.delete("ETag");
    headers.set("Cache-Control", "no-store");
    return new Response(body, {
      status: asset.status,
      statusText: asset.statusText,
      headers
    });
  }
};
