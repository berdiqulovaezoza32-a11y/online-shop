CREATE DATABASE IF NOT EXISTS shop CHARACTER SET utf8mb4;
USE shop;

CREATE TABLE customers (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  full_name  VARCHAR(120) NOT NULL,
  email      VARCHAR(120) NOT NULL UNIQUE,
  phone      VARCHAR(30),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  name     VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  price    DECIMAL(12,2) NOT NULL CHECK (price > 0),
  stock    INT NOT NULL DEFAULT 0 CHECK (stock >= 0)
);

CREATE TABLE orders (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  status      ENUM('new','paid','shipped','delivered','cancelled') DEFAULT 'new',
  total       DECIMAL(14,2) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE order_items (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  order_id   INT NOT NULL,
  product_id INT NOT NULL,
  quantity   INT NOT NULL CHECK (quantity > 0),
  price      DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO customers (full_name, email, phone) VALUES
 ('Aliyev Vali', 'vali@example.com', '+998901234567'),
 ('Karimova Dilnoza', 'dilnoza@example.com', '+998935551122');
INSERT INTO products (name, category, price, stock) VALUES
 ('Noutbuk Lenovo IdeaPad', 'Kompyuter', 8500000, 10),
 ('Smartfon Samsung A55', 'Telefon', 4200000, 25),
 ('Simsiz quloqchin', 'Aksessuar', 350000, 60);
