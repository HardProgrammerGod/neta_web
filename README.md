# Neta App

    npm install
    cp .env.example .env.local   # Windows: copy .env.example .env.local, потім заповнити
    npm run dev

Потрібен Node.js 20.9+. Сайту потрібен сервер (не статичний експорт): Render Web Service або Vercel.
Припущення про колонки БД, які треба звірити зі схемою: lib/data.ts (мапери normalizeQuestion, correctIndex, topicLabel).
