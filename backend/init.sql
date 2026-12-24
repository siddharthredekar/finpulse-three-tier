CREATE TABLE IF NOT EXISTS accounts (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  account_type VARCHAR(20) NOT NULL,
  balance NUMERIC(14,2) NOT NULL DEFAULT 0,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  last_four CHAR(4) NOT NULL
);

CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  merchant VARCHAR(80) NOT NULL,
  category VARCHAR(40) NOT NULL,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  transaction_type VARCHAR(10) NOT NULL CHECK (transaction_type IN ('income', 'expense')),
  status VARCHAR(20) NOT NULL DEFAULT 'completed',
  transaction_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date DESC);

INSERT INTO accounts (name, account_type, balance, currency, last_four)
SELECT 'Everyday Checking', 'checking', 128450.75, 'INR', '4821'
WHERE NOT EXISTS (SELECT 1 FROM accounts);

INSERT INTO accounts (name, account_type, balance, currency, last_four)
SELECT 'Growth Savings', 'savings', 342800.00, 'INR', '9016'
WHERE NOT EXISTS (SELECT 1 FROM accounts WHERE account_type = 'savings');

INSERT INTO transactions (merchant, category, amount, transaction_type, status, transaction_date)
SELECT seed.merchant, seed.category, seed.amount, seed.kind, 'completed', NOW() - seed.days_ago * INTERVAL '1 day'
FROM (VALUES
 ('Salary — Acme Technologies', 'Income', 95000.00, 'income', 2),
 ('Blue Tokai Coffee', 'Food & Drink', 420.00, 'expense', 1),
 ('Reliance Digital', 'Shopping', 8499.00, 'expense', 2),
 ('Uber India', 'Transport', 286.00, 'expense', 3),
 ('Electricity Bill', 'Utilities', 1840.00, 'expense', 4),
 ('Freelance project', 'Income', 12500.00, 'income', 6),
 ('Netflix', 'Subscriptions', 649.00, 'expense', 7),
 ('BigBasket', 'Groceries', 2350.00, 'expense', 8)
) AS seed(merchant, category, amount, kind, days_ago)
WHERE NOT EXISTS (SELECT 1 FROM transactions);
