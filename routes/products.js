const express = require('express');
const db = require('../db');
const { validateProduct } = require('../utils/validate');
const router = express.Router();

// READ + SEARCH: GET /products?q=noutbuk
router.get('/', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const [rows] = q
      ? await db.query(
          'SELECT * FROM products WHERE name LIKE ? OR category LIKE ? ORDER BY id DESC',
          [`%${q}%`, `%${q}%`])
      : await db.query('SELECT * FROM products ORDER BY id DESC');
    res.render('products/list', { products: rows, q });
  } catch (e) { next(e); }
});

router.get('/new', (req, res) =>
  res.render('products/form', { product: {}, errors: [], action: '/products' }));

// CREATE
router.post('/', async (req, res, next) => {
  try {
    const errors = validateProduct(req.body);
    if (errors.length) {
      return res.status(400).render('products/form',
        { product: req.body, errors, action: '/products' });
    }
    const { name, category, price, stock } = req.body;
    await db.query(
      'INSERT INTO products (name, category, price, stock) VALUES (?, ?, ?, ?)',
      [name.trim(), category, price, stock]);
    res.redirect('/products');
  } catch (e) { next(e); }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const [[product]] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) return res.status(404).send('Mahsulot topilmadi');
    res.render('products/form',
      { product, errors: [], action: `/products/${product.id}` });
  } catch (e) { next(e); }
});

// UPDATE
router.post('/:id', async (req, res, next) => {
  try {
    const errors = validateProduct(req.body);
    if (errors.length) {
      return res.status(400).render('products/form',
        { product: { ...req.body, id: req.params.id }, errors,
          action: `/products/${req.params.id}` });
    }
    const { name, category, price, stock } = req.body;
    await db.query(
      'UPDATE products SET name=?, category=?, price=?, stock=? WHERE id=?',
      [name.trim(), category, price, stock, req.params.id]);
    res.redirect('/products');
  } catch (e) { next(e); }
});

// DELETE
router.post('/:id/delete', async (req, res, next) => {
  try {
    await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.redirect('/products');
  } catch (e) {
    if (e.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).send('Bu mahsulot buyurtmalarda ishlatilgan, o‘chirib bo‘lmaydi');
    }
    next(e);
  }
});

module.exports = router;
