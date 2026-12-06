# Onlayn do‘kon — monolit ilova (3-variant)

## Lokal ishga tushirish
1. MySQL’ni o‘rnating va bazani yarating:  `mysql -u root -p < sql/schema.sql`
2. `cp .env.example .env`  (Windows: `copy .env.example .env`) va DB_PASSWORD ni yozing
3. `npm install`
4. `npm start`  ->  http://localhost:3000
5. Testlar: `npm test`

## Docker bilan (ilova + MySQL + xabarnoma servisi)
1. `.env` faylida DB_PASSWORD va NOTIFY_API_KEY bo‘lsin
2. `docker compose up -d --build`
3. Ilova: http://localhost:3000   Xabarnoma servisi: http://localhost:4000/health
4. Xabarlar jurnali: `docker compose logs notification-service`

## Mikroservissiz (faqat monolit) o‘lchash
.env da NOTIFY_URL qatorini o‘chiring yoki bo‘sh qoldiring.

## GitHub Actions
Repozitoriya Secrets bo‘limiga RAILWAY_TOKEN qo‘shing (deploy bosqichi uchun).
