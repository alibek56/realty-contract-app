// Netlify Function: Yandex Vision OCR proxy.
// API credentials stay in Netlify environment variables, never in browser code.
export default async (request) => {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Метод не поддерживается.' }), {
      status: 405, headers: { 'content-type': 'application/json; charset=utf-8' }
    });
  }

  const apiKey = process.env.YANDEX_API_KEY;
  const folderId = process.env.YANDEX_FOLDER_ID;

  if (!apiKey || !folderId) {
    return new Response(JSON.stringify({ error: 'Облачный OCR ещё не настроен: в Нетлифай нужны YANDEX_API_KEY и YANDEX_FOLDER_ID.' }), {
      status: 503, headers: { 'content-type': 'application/json; charset=utf-8' }
    });
  }

  try {
    const body = await request.json();
    const imageBase64 = body?.imageBase64;
    const mimeType = body?.mimeType;

    if (typeof imageBase64 !== 'string' || !imageBase64 || imageBase64.length > 5_600_000) {
      return new Response(JSON.stringify({ error: 'Фотография отсутствует или слишком большая.' }), {
        status: 413, headers: { 'content-type': 'application/json; charset=utf-8' }
      });
    }

    if (!['JPEG', 'PNG'].includes(mimeType)) {
      return new Response(JSON.stringify({ error: 'Поддерживаются только JPEG и PNG.' }), {
        status: 400, headers: { 'content-type': 'application/json; charset=utf-8' }
      });
    }

    const upstream = await fetch('https://ai.api.cloud.yandex.net/ocr/v1/recognizeText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Api-Key ${apiKey}`,
        'x-folder-id': folderId
      },
      body: JSON.stringify({
        mimeType,
        languageCodes: ['ru', 'en'],
        model: 'page',
        content: imageBase64
      })
    });

    const result = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      return new Response(JSON.stringify({ error: result?.message || `Yandex Vision OCR вернул ошибку ${upstream.status}.` }), {
        status: upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502,
        headers: { 'content-type': 'application/json; charset=utf-8' }
      });
    }

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store'
      }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: 'Не удалось обработать запрос облачного распознавания.' }), {
      status: 500, headers: { 'content-type': 'application/json; charset=utf-8' }
    });
  }
};
