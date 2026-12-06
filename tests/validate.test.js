const { validateProduct, validateEmail, validateCustomer } = require('../utils/validate');

describe('validateProduct', () => {
  test('to‘g‘ri ma’lumotlar xatosiz o‘tadi', () => {
    expect(validateProduct({ name: 'Noutbuk', price: '8500000', stock: '5' })).toHaveLength(0);
  });
  test('manfiy narx rad etiladi', () => {
    expect(validateProduct({ name: 'Noutbuk', price: '-1', stock: '5' })).toHaveLength(1);
  });
  test('bo‘sh nom rad etiladi', () => {
    expect(validateProduct({ name: '', price: '100', stock: '1' }).length).toBeGreaterThan(0);
  });
  test('kasr qoldiq rad etiladi', () => {
    expect(validateProduct({ name: 'Sichqoncha', price: '100', stock: '1.5' })).toHaveLength(1);
  });
});

describe('validateEmail / validateCustomer', () => {
  test('to‘g‘ri email', () => expect(validateEmail('a@b.uz')).toBe(true));
  test('noto‘g‘ri email', () => expect(validateEmail('abc')).toBe(false));
  test('mijoz ma’lumotlari', () => {
    expect(validateCustomer({ full_name: 'Aliyev Vali', email: 'vali@example.com' })).toHaveLength(0);
  });
});
