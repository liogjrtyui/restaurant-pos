-- Restaurant POS System Schema
DROP TABLE IF EXISTS stock_log;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS recipe;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS ingredients;
DROP TABLE IF EXISTS tables;
DROP TABLE IF EXISTS suppliers;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff' CHECK(role IN ('admin','staff','kitchen')),
  password_hash TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE menu_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER REFERENCES categories(id),
  name TEXT NOT NULL,
  price REAL NOT NULL,
  image TEXT,
  description TEXT,
  status TEXT DEFAULT 'active' CHECK(status IN ('active','inactive')),
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE ingredients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT '份',
  stock_qty REAL NOT NULL DEFAULT 0,
  alert_threshold REAL NOT NULL DEFAULT 10,
  supplier_id INTEGER REFERENCES suppliers(id)
);

CREATE TABLE recipe (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  menu_item_id INTEGER NOT NULL REFERENCES menu_items(id),
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id),
  qty REAL NOT NULL DEFAULT 1
);

CREATE TABLE tables (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  label TEXT NOT NULL,
  capacity INTEGER DEFAULT 4,
  status TEXT DEFAULT 'free' CHECK(status IN ('free','occupied','reserved'))
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_id INTEGER REFERENCES tables(id),
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending','preparing','ready','served','paid','cancelled')),
  total REAL DEFAULT 0,
  note TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  paid_at TEXT
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  menu_item_id INTEGER NOT NULL REFERENCES menu_items(id),
  qty INTEGER NOT NULL DEFAULT 1,
  price REAL NOT NULL,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending','preparing','done','served','cancelled'))
);

CREATE TABLE stock_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id),
  type TEXT NOT NULL CHECK(type IN ('in','out','waste')),
  qty REAL NOT NULL,
  note TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE suppliers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  contact TEXT,
  phone TEXT
);

-- Default admin
INSERT INTO users (name, role, password_hash) VALUES ('管理员', 'admin', '$2a$10$dummyhash_admin123456789abcdefghij');
INSERT INTO categories (name) VALUES ('热菜'), ('凉菜'), ('饮品'), ('主食');
INSERT INTO tables (label, capacity) VALUES
  ('大厅-1', 4), ('大厅-2', 4), ('大厅-3', 6),
  ('包间-1', 10), ('包间-2', 8), ('包间-3', 12);
