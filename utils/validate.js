// utils/validate.js - oddiy validatsiya funksiyalari
function validateProduct(body) {
  const errors = [];
  if (!body.name || body.name.trim().length < 2) {
    errors.push('Mahsulot nomi kamida 2 ta belgidan iborat bo‘lishi kerak');
  }
  const price = Number(body.price);
  if (!Number.isFinite(price) || price <= 0) {
    errors.push('Narx musbat son bo‘lishi kerak');
  }
  const stock = Number(body.stock);
  if (!Number.isInteger(stock) || stock < 0) {
    errors.push('Qoldiq manfiy bo‘lmagan butun son bo‘lishi kerak');
  }
  return errors;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '');
}

function validateCustomer(body) {
  const errors = [];
  if (!body.full_name || body.full_name.trim().length < 3) {
    errors.push('F.I.Sh. kamida 3 ta belgidan iborat bo‘lishi kerak');
  }
  if (!validateEmail(body.email)) errors.push('Email manzili noto‘g‘ri');
  return errors;
}

module.exports = { validateProduct, validateEmail, validateCustomer };
