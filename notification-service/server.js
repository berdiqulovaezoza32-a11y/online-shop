// notification-service/server.js
const express = require('express');
const app = express();
app.use(express.json());

const API_KEY = process.env.API_KEY || '';
const sent = [];   // yuborilgan xabarlar jurnali (o‘quv maqsadida xotirada)

const TEMPLATES = {
  new:       (o) => `Hurmatli ${o.customer}, #${o.orderId}-buyurtmangiz qabul qilindi. Summa: ${o.total} so‘m.`,
  paid:      (o) => `#${o.orderId}-buyurtma uchun to‘lov qabul qilindi. Rahmat!`,
  shipped:   (o) => `#${o.orderId}-buyurtmangiz yo‘lga chiqdi.`,
  delivered: (o) => `#${o.orderId}-buyurtmangiz yetkazib berildi.`,
  cancelled: (o) => `#${o.orderId}-buyurtmangiz bekor qilindi.`
};

function auth(req, res, next) {
  if (API_KEY && req.get('x-api-key') !== API_KEY) {
    return res.status(401).json({ error: 'Ruxsat yo‘q' });
  }
  next();
}

app.get('/health', (req, res) => res.json({ status: 'ok', sent: sent.length }));

app.post('/api/notifications', auth, (req, res) => {
  const { orderId, customer, email, status, total } = req.body || {};
  if (!orderId || !customer || !email || !TEMPLATES[status]) {
    return res.status(400).json({ error: 'So‘rov ma’lumotlari noto‘g‘ri' });
  }
  const message = TEMPLATES[status]({ orderId, customer, total });
  const item = { id: sent.length + 1, orderId, email, status, message,
                 sentAt: new Date().toISOString() };
  sent.push(item);
  console.log(`[EMAIL -> ${email}] ${message}`);   // haqiqiy SMTP o‘rniga jurnal
  res.status(201).json(item);
});

app.get('/api/notifications', auth, (req, res) => res.json(sent));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Notification service ${PORT}-portda`));
