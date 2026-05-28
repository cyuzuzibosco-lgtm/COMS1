const express = require('express');
const db = require('../db');
const router = express.Router();

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized' });
  next();
};

router.post('/', auth, async (req, res, next) => {
  try {
    const { CustomerName, PhoneNumber, Address } = req.body;
    if (!CustomerName || !PhoneNumber || !Address)
      return res.status(400).json({ message: 'All fields required' });
    const [result] = await db.query(
      'INSERT INTO customers (CustomerName, PhoneNumber, Address) VALUES (?, ?, ?)',
      [CustomerName, PhoneNumber, Address]
    );
    res.status(201).json({ message: 'Customer added', CustomerID: result.insertId });
  } catch (e) { next(e); }
});

router.get('/', auth, async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM customers ORDER BY CustomerID DESC');
    res.json(rows);
  } catch (e) { next(e); }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const { CustomerName, PhoneNumber, Address } = req.body;
    await db.query(
      'UPDATE customers SET CustomerName=?, PhoneNumber=?, Address=? WHERE CustomerID=?',
      [CustomerName, PhoneNumber, Address, req.params.id]
    );
    res.json({ message: 'Customer updated' });
  } catch (e) { next(e); }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    await db.query('DELETE FROM customers WHERE CustomerID=?', [req.params.id]);
    res.json({ message: 'Customer deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
