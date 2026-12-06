const express = require('express');
const db = require('../db');
const { validateCustomer } = require('../utils/validate');
const router = express.Router();

// READ + SEARCH
router.get('/', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const [rows] = q
      ? await db.query('SELECT * FROM customers WHERE full_name LIKE ? OR email LIKE ? ORDER BY id DESC', [`%${q}%`, `%${q}%`])
      : await db.query('SELECT * FROM customers ORDER BY id DESC');
    res.render('customers/list', { customers: rows, q });
  } catch (e) { next(e); }
});

router.get('/new', (req, res) =>
  res.render('customers/form', { customer: {}, errors: [], action: '/customers' }));

// CREATE
router.post('/', async (req, res, next) => {
  try {
    const errors = validateCustomer(req.body);
    if (errors.length) {
      return res.status(400).render('customers/form', { customer: req.body, errors, action: '/customers' });
    }
    const { full_name, email, phone } = req.body;
    await db.query('INSERT INTO customers (full_name, email, phone) VALUES (?, ?, ?)',
      [full_name.trim(), email.trim(), phone]);
    res.redirect('/customers');
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(400).render('customers/form',
        { customer: req.body, errors: ['Bu email allaqachon ro‘yxatdan o‘tgan'], action: '/customers' });
    }
    next(e);
  }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const [[customer]] = await db.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
    if (!customer) return res.status(404).send('Mijoz topilmadi');
    res.render('customers/form', { customer, errors: [], action: `/customers/${customer.id}` });
  } catch (e) { next(e); }
});

// UPDATE
router.post('/:id', async (req, res, next) => {
  try {
    const errors = validateCustomer(req.body);
    if (errors.length) {
      return res.status(400).render('customers/form',
        { customer: { ...req.body, id: req.params.id }, errors, action: `/customers/${req.params.id}` });
    }
    const { full_name, email, phone } = req.body;
    await db.query('UPDATE customers SET full_name=?, email=?, phone=? WHERE id=?',
      [full_name.trim(), email.trim(), phone, req.params.id]);
    res.redirect('/customers');
  } catch (e) { next(e); }
});

// DELETE
router.post('/:id/delete', async (req, res, next) => {
  try {
    await db.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
    res.redirect('/customers');
  } catch (e) {
    if (e.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).send('Bu mijozning buyurtmalari bor, o‘chirib bo‘lmaydi');
    }
    next(e);
  }
});

module.exports = router;
