const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '20kb' }));

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.get('/api/dashboard', async (_req, res) => {
  try {
    const [accounts, transactions, totals] = await Promise.all([
      pool.query('SELECT id, name, account_type, balance, currency, last_four FROM accounts ORDER BY id'),
      pool.query('SELECT id, merchant, category, amount, transaction_type, status, transaction_date FROM transactions ORDER BY transaction_date DESC, id DESC LIMIT 8'),
      pool.query(`SELECT
        COALESCE(SUM(CASE WHEN transaction_type = 'income' THEN amount ELSE 0 END), 0) AS income,
        COALESCE(SUM(CASE WHEN transaction_type = 'expense' THEN amount ELSE 0 END), 0) AS expenses
        FROM transactions
        WHERE date_trunc('month', transaction_date) = date_trunc('month', CURRENT_DATE)`)
    ]);
    const balance = accounts.rows.reduce((sum, account) => sum + Number(account.balance), 0);
    res.json({
      totalBalance: balance,
      monthlyIncome: Number(totals.rows[0].income),
      monthlyExpenses: Number(totals.rows[0].expenses),
      accounts: accounts.rows,
      transactions: transactions.rows
    });
  } catch (error) {
    console.error('Dashboard error:', error.message);
    res.status(500).json({ error: 'Unable to load dashboard' });
  }
});

app.get('/api/accounts', async (_req, res) => {
  try {
    const result = await pool.query('SELECT id, name, account_type, balance, currency, last_four FROM accounts ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Unable to load accounts' });
  }
});

app.get('/api/transactions', async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM transactions ORDER BY transaction_date DESC, id DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Unable to load transactions' });
  }
});

app.post('/api/transactions', async (req, res) => {
  const { merchant, category, amount, transaction_type = 'expense' } = req.body;
  const numericAmount = Number(amount);
  if (!merchant || !category || !Number.isFinite(numericAmount) || numericAmount <= 0 ||
      !['income', 'expense'].includes(transaction_type)) {
    return res.status(400).json({ error: 'Provide merchant, category, positive amount, and a valid transaction_type.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const inserted = await client.query(
      `INSERT INTO transactions (merchant, category, amount, transaction_type, status)
       VALUES ($1, $2, $3, $4, 'completed')
       RETURNING *`,
      [merchant.trim().slice(0, 80), category.trim().slice(0, 40), numericAmount, transaction_type]
    );
    // Update the demo checking account balance. This is illustrative only.
    const delta = transaction_type === 'income' ? numericAmount : -numericAmount;
    await client.query('UPDATE accounts SET balance = balance + $1 WHERE account_type = $2',
      [delta, 'checking']);
    await client.query('COMMIT');
    res.status(201).json(inserted.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create transaction error:', error.message);
    res.status(500).json({ error: 'Unable to create transaction' });
  } finally {
    client.release();
  }
});

app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

app.listen(port, () => console.log(`FinPulse API listening on port ${port}`));
