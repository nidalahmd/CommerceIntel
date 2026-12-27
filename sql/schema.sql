DROP TABLE IF EXISTS sales;
CREATE TABLE sales (
  invoice_id TEXT PRIMARY KEY, city TEXT NOT NULL, category TEXT NOT NULL,
  customer_type TEXT NOT NULL, gender TEXT NOT NULL, date TEXT NOT NULL,
  time TEXT NOT NULL, payment TEXT NOT NULL, quantity INTEGER NOT NULL CHECK(quantity > 0),
  unit_price REAL NOT NULL CHECK(unit_price > 0), sales REAL NOT NULL CHECK(sales > 0),
  rating REAL NOT NULL CHECK(rating BETWEEN 0 AND 10), gross_income REAL NOT NULL CHECK(gross_income >= 0)
);
CREATE INDEX idx_sales_date ON sales(date);
CREATE INDEX idx_sales_city_category ON sales(city,category);
