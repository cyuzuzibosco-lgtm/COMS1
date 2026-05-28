const express = require('express');
const db = require('../db');
const router = express.Router();

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized' });
  next();
};

router.post('/', auth, async (req, res, next) => {
  try {
    const { OrderID, PaymentAmount, PaymentMethod, PaymentDate } = req.body;
    if (!OrderID || !PaymentAmount || !PaymentMethod || !PaymentDate)
      return res.status(400).json({ message: 'All fields required' });
    const [result] = await db.query(
      'INSERT INTO payments (OrderID, PaymentAmount, PaymentMethod, PaymentDate) VALUES (?, ?, ?, ?)',
      [OrderID, PaymentAmount, PaymentMethod, PaymentDate]
    );
    res.status(201).json({ message: 'Payment added', PaymentID: result.insertId });
  } catch (e) { next(e); }
});

router.get('/', auth, async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, o.ProductName, o.TotalAmount, c.CustomerName
       FROM payments p
       JOIN orders o ON p.OrderID = o.OrderID
       JOIN customers c ON o.CustomerID = c.CustomerID
       ORDER BY p.PaymentID DESC`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const { OrderID, PaymentAmount, PaymentMethod, PaymentDate } = req.body;
    await db.query(
      'UPDATE payments SET OrderID=?, PaymentAmount=?, PaymentMethod=?, PaymentDate=? WHERE PaymentID=?',
      [OrderID, PaymentAmount, PaymentMethod, PaymentDate, req.params.id]
    );
    res.json({ message: 'Payment updated' });
  } catch (e) { next(e); }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    await db.query('DELETE FROM payments WHERE PaymentID=?', [req.params.id]);
    res.json({ message: 'Payment deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
