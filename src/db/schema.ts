export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS customers (
  customer_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  join_date DATE NOT NULL,
  country TEXT NOT NULL,
  segment TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  product_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  subcategory TEXT NOT NULL,
  price REAL NOT NULL,
  cost REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  order_date DATE NOT NULL,
  status TEXT NOT NULL,
  total_amount REAL NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

CREATE TABLE IF NOT EXISTS order_items (
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  discount REAL DEFAULT 0,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
);

CREATE TABLE IF NOT EXISTS payments (
  payment_id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  payment_date DATE NOT NULL,
  amount REAL NOT NULL,
  method TEXT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

CREATE TABLE IF NOT EXISTS reviews (
  review_id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL,
  customer_id INTEGER NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_date DATE NOT NULL,
  comment TEXT,
  FOREIGN KEY (product_id) REFERENCES products(product_id),
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);
`;

export const TABLE_INFO = [
    {
        name: 'customers',
        columns: [
            { name: 'customer_id', type: 'INTEGER', pk: true },
            { name: 'name', type: 'TEXT', pk: false },
            { name: 'email', type: 'TEXT', pk: false },
            { name: 'join_date', type: 'DATE', pk: false },
            { name: 'country', type: 'TEXT', pk: false },
            { name: 'segment', type: 'TEXT', pk: false },
        ],
        description: 'Customer profiles with segmentation data'
    },
    {
        name: 'products',
        columns: [
            { name: 'product_id', type: 'INTEGER', pk: true },
            { name: 'name', type: 'TEXT', pk: false },
            { name: 'category', type: 'TEXT', pk: false },
            { name: 'subcategory', type: 'TEXT', pk: false },
            { name: 'price', type: 'REAL', pk: false },
            { name: 'cost', type: 'REAL', pk: false },
        ],
        description: 'Product catalog with pricing and cost data'
    },
    {
        name: 'orders',
        columns: [
            { name: 'order_id', type: 'INTEGER', pk: true },
            { name: 'customer_id', type: 'INTEGER', pk: false },
            { name: 'order_date', type: 'DATE', pk: false },
            { name: 'status', type: 'TEXT', pk: false },
            { name: 'total_amount', type: 'REAL', pk: false },
        ],
        description: 'Order headers with status tracking'
    },
    {
        name: 'order_items',
        columns: [
            { name: 'order_id', type: 'INTEGER', pk: true },
            { name: 'product_id', type: 'INTEGER', pk: true },
            { name: 'quantity', type: 'INTEGER', pk: false },
            { name: 'unit_price', type: 'REAL', pk: false },
            { name: 'discount', type: 'REAL', pk: false },
        ],
        description: 'Line items with quantity and discounts'
    },
    {
        name: 'payments',
        columns: [
            { name: 'payment_id', type: 'INTEGER', pk: true },
            { name: 'order_id', type: 'INTEGER', pk: false },
            { name: 'payment_date', type: 'DATE', pk: false },
            { name: 'amount', type: 'REAL', pk: false },
            { name: 'method', type: 'TEXT', pk: false },
        ],
        description: 'Payment transactions by method'
    },
    {
        name: 'reviews',
        columns: [
            { name: 'review_id', type: 'INTEGER', pk: true },
            { name: 'product_id', type: 'INTEGER', pk: false },
            { name: 'customer_id', type: 'INTEGER', pk: false },
            { name: 'rating', type: 'INTEGER', pk: false },
            { name: 'review_date', type: 'DATE', pk: false },
            { name: 'comment', type: 'TEXT', pk: false },
        ],
        description: 'Customer product reviews and ratings'
    },
];
