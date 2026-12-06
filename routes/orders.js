const express = require('express');
const db = require('../db');
const { notifyOrder } = require('../services/notifier');
const router = express.Router();
const STATUSES = ['new', 'paid', 'shipped', 'delivered', 'cancelled'];

// READ: buyurtmalar ro‘yxati (JOIN)
router.get('/', async (req, res, next) => {
  try {
    const [orders] = await db.query(
      `SELECT o.id, o.status, o.total, o.created_at, c.full_name
         FROM orders o JOIN customers c ON c.id = o.customer_id
        ORDER BY o.id DESC`);
    res.render('orders/list', { orders, statuses: STATUSES });
  } catch (e) { next(e); }
});

router.get('/new', async (req, res, next) => {
  try {
    const [customers] = await db.query('SELECT id, full_name FROM customers ORDER BY full_name');
    const [products] = await db.query('SELECT id, name, price, stock FROM products WHERE stock > 0');
    res.render('orders/form', { customers, products });
  } catch (e) { next(e); }
});

// CREATE: buyurtma yaratish (tranzaksiya ichida)
router.post('/', async (req, res, next) => {
  const conn = await db.getConnection();
  try {
    const { customer_id, product_id, quantity } = req.body;
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) throw new Error('Miqdor noto‘g‘ri');

    await conn.beginTransaction();
    const [[product]] = await conn.query(
      'SELECT * FROM products WHERE id = ? FOR UPDATE', [product_id]);
    if (!product || product.stock < qty) throw new Error('Omborda yetarli mahsulot yo‘q');

    const total = product.price * qty;
    const [r] = await conn.query(
      'INSERT INTO orders (customer_id, status, total) VALUES (?, "new", ?)',
      [customer_id, total]);
    await conn.query(
      'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
      [r.insertId, product.id, qty, product.price]);
    await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [qty, product.id]);
    await conn.commit();

    // 3-bosqich: xabarnoma moduli alohida mikroservisga REST orqali yuboriladi
    const [[cust]] = await db.query(
      'SELECT full_name, email FROM customers WHERE id = ?', [customer_id]);
    notifyOrder({ orderId: r.insertId, customer: cust.full_name,
                  email: cust.email, status: 'new', total });
    res.redirect('/orders');
  } catch (e) {
    await conn.rollback();
    res.status(400).send(e.message);
  } finally {
    conn.release();
  }
});

// UPDATE: buyurtma holatini o‘zgartirish
router.post('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!STATUSES.includes(status)) return res.status(400).send('Holat noto‘g‘ri');
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    const [[o]] = await db.query(
      `SELECT o.id, o.total, c.full_name, c.email FROM orders o
         JOIN customers c ON c.id = o.customer_id WHERE o.id = ?`, [req.params.id]);
    notifyOrder({ orderId: o.id, customer: o.full_name, email: o.email,
                  status, total: o.total });
    res.redirect('/orders');
  } catch (e) { next(e); }
});

// DELETE
router.post('/:id/delete', async (req, res, next) => {
  try {
    await db.query('DELETE FROM orders WHERE id = ?', [req.params.id]);
    res.redirect('/orders');
  } catch (e) { next(e); }
});

module.exports = router;
