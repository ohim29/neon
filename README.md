NEON FUTURES AI — Live API Build
================================

Что внутри
----------
- `server.js` — мини-прокси на Express, ходит в публичные REST API Binance Futures и Bybit v5.
- `public/index.html` — обновлённый фронтенд, который тянет данные через локальные эндпоинты `/api/*`.
- `.env.example` — пример переменных окружения (ключи не нужны для публичных роутов).
- `package.json` — скрипты для запуска.

Запуск
------
1) Установите Node.js 18+.
2) Скопируйте `.env.example` в `.env` (опционально измените PORT, базовые URL).
3) Установите зависимости:
   npm i
4) Стартуйте сервер:
   npm run start
5) Откройте в браузере: http://localhost:5173

Функционал
----------
- Binance:
  - `/api/binance/ticker?symbol=BTCUSDT` — 24h тикер.
  - `/api/binance/price?symbol=BTCUSDT` — последняя цена.
  - `/api/binance/funding?symbol=BTCUSDT` — текущая ставка финансирования (premiumIndex).
  - `/api/binance/openInterest?symbol=BTCUSDT` — текущий открытый интерес.
- Bybit:
  - `/api/bybit/tickers?category=linear&symbol=BTCUSDT` — тикеры линейных USDT перпетуалов.
  - `/api/bybit/funding?category=linear&symbol=BTCUSDT` — последняя funding ставка (history limit=1).

Заметки
------
- В браузере прямые запросы к биржам часто упираются в CORS. Поэтому фронтенд обращается к локальному прокси (`server.js`).
- WebSocketы можно добавить отдельно (например, стрим котировок Binance: `wss://fstream.binance.com/ws/btcusdt@miniTicker`), но для простоты здесь REST + периодические обновления.
- Если хотите реальную "AI FORECAST", подключите свой сервис/модель и подставляйте ENTRY/TP/SL в `renderForecastBox(...)`.
- Для приватных методов (ордеры/баланс) потребуется подпись и хранение ключей на бэкенде — никогда не храните секреты в браузере.
