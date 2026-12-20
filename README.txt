ПРОЕКТ «ДОГОВОР НЕДВИЖИМОСТИ» — исправленная структура файлов

ВАЖНО: загружайте СОДЕРЖИМОЕ этой папки в корень GitHub-репозитория, а не саму внешнюю папку realty-contract-app-main. В корне репозитория должны одновременно находиться index.html, app.js, style.css и netlify.toml.

ОБЯЗАТЕЛЬНЫЕ ПАПКИ И ФАЙЛЫ
- js/jszip.min.js
- templates/cash_template.docx
- templates/domclick_template.docx
- icons/icon-192.png и icons/icon-512.png
- netlify/functions/ocr.mjs

НАСТРОЙКИ NETLIFY
- Base directory: оставить пустым (корень репозитория).
- Build command: пусто / Not set.
- Publish directory: . (точка).
- Functions directory: netlify/functions (задаётся в netlify.toml).

ОБЛАЧНЫЙ OCR
Функция вызывается по адресу /.netlify/functions/ocr и требует переменные Netlify YANDEX_API_KEY и YANDEX_FOLDER_ID. Секреты не помещать в архив, GitHub или клиентский JavaScript.

ПРОВЕРКА
Локальное распознавание Tesseract.js работает в браузере. Облачный OCR отправляет фотографию в Yandex Cloud только после явного согласия пользователя. Распознанные паспортные данные обязательно сверяйте с оригиналом. Реальный вызов Yandex Vision в этой сборке не тестировался без доступа к секретным ключам и аккаунту.
