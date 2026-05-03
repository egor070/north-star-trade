NORTH STAR TRADE — Netlify/Vercel deploy package

Как загрузить на Netlify:
1. Зайдите на https://app.netlify.com/drop
2. Перетащите всю папку north_star_trade_deploy или этот zip-архив.
3. После загрузки Netlify выдаст временную ссылку.
4. В Site settings можно изменить имя проекта.

Как загрузить на Vercel:
1. Создайте проект на https://vercel.com/new
2. Загрузите папку/репозиторий с этими файлами.
3. Build command оставьте пустым. Output directory: .

Главный файл сайта: index.html
Юридические/SEO-страницы: /pages
Backend-заготовки: /backend — для боевой отправки заявок в Telegram/Google Sheets нужен отдельный Node.js сервер или Vercel Functions.

Пароль админки на сайте: nst2025


SITE-ONLY UPGRADE:
- Добавлен thank-you экран после отправки заявки.
- Добавлены бейджи товаров и фильтр только популярных товаров.
- Добавлен квиз быстрого подбора.
- Добавлены блоки направлений и условий для дорогих товаров.
- Все изменения работают без сервера, токенов и внешних ключей.
