export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/refresh" && request.method === "GET") {
      const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Обновление приложения</title><p style="font:16px -apple-system;padding:24px">Обновляем приложение…</p><script>(async()=>{try{const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(r=>r.unregister()));if("caches"in window){const keys=await caches.keys();await Promise.all(keys.map(k=>caches.delete(k)));}}catch(e){}location.replace("/?refresh="+Date.now())})()</script>`;
      return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }

    if (url.pathname === "/api/egrn/start") {
      if (request.method !== "POST") return Response.json({ error: "Поддерживается только POST." }, { status: 405 });
      const apiKey=env.YANDEX_API_KEY, folderId=env.YANDEX_FOLDER_ID;
      if(!apiKey||!folderId)return Response.json({error:"Не настроены секреты YANDEX_API_KEY и YANDEX_FOLDER_ID."},{status:503});
      try{
        const body=await request.json(), pdfBase64=body?.pdfBase64;
        if(typeof pdfBase64!=="string"||!pdfBase64||pdfBase64.length>14000000)return Response.json({error:"PDF отсутствует или превышает лимит 10 МБ."},{status:413});
        const upstream=await fetch("https://ai.api.cloud.yandex.net/ocr/v1/recognizeTextAsync",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Api-Key ${apiKey}`,"x-folder-id":folderId},body:JSON.stringify({mimeType:"application/pdf",languageCodes:["ru"],model:"page",content:pdfBase64})});
        const result=await upstream.json().catch(()=>({}));
        if(!upstream.ok||!result.id)return Response.json({error:result?.message||`Yandex OCR: ошибка ${upstream.status}.`},{status:upstream.status||502});
        return Response.json({operationId:result.id},{headers:{"Cache-Control":"no-store"}});
      }catch(error){return Response.json({error:error?.message||"Не удалось отправить PDF в Yandex Cloud."},{status:500})}
    }
    if (url.pathname === "/api/egrn/result") {
      if(request.method!=="GET")return Response.json({error:"Поддерживается только GET."},{status:405});
      const apiKey=env.YANDEX_API_KEY,folderId=env.YANDEX_FOLDER_ID,operationId=url.searchParams.get("operationId");
      if(!apiKey||!folderId)return Response.json({error:"Не настроены секреты YANDEX_API_KEY и YANDEX_FOLDER_ID."},{status:503});
      if(!operationId||!/^[a-zA-Z0-9_-]{8,200}$/.test(operationId))return Response.json({error:"Некорректный идентификатор OCR-операции."},{status:400});
      try{
        const upstream=await fetch("https://ai.api.cloud.yandex.net/ocr/v1/getRecognition?operationId="+encodeURIComponent(operationId),{headers:{"Authorization":`Api-Key ${apiKey}`,"x-folder-id":folderId}});
        const rawText=await upstream.text();
        if(!upstream.ok){
          // Yandex Vision returns HTTP 404 while an asynchronous PDF operation is still running.
          if(upstream.status===404&&/operation data is not ready|not ready/i.test(rawText)){
            return Response.json({ready:false,rawText:""},{headers:{"Cache-Control":"no-store"}});
          }
          return Response.json({error:rawText.slice(0,1000)||`Yandex OCR: ошибка ${upstream.status}.`},{status:upstream.status});
        }
        return Response.json({ready:!!rawText.trim(),rawText},{headers:{"Cache-Control":"no-store"}});
      }catch(error){return Response.json({error:error?.message||"Не удалось получить результат Yandex Cloud."},{status:502})}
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
