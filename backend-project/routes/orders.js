const express = require('express');
const db = require('../db');
const router = express.Router();

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized' });
  next();
};

router.post('/', auth, async (req, res, next) => {
  try {
    const { CustomerID, ProductName, OrderedQuantity, UnitPrice, OrderDate } = req.body;
    if (!CustomerID || !ProductName || !OrderedQuantity || !UnitPrice)
      return res.status(400).json({ message: 'All fields required' });
    const TotalAmount = parseFloat(OrderedQuantity) * parseFloat(UnitPrice);
    const date = OrderDate || new Date().toISOString().split('T')[0];
    const [result] = await db.query(
      'INSERT INTO orders (CustomerID, ProductName, OrderedQuantity, UnitPrice, TotalAmount, OrderDate) VALUES (?, ?, ?, ?, ?, ?)',
      [CustomerID, ProductName, OrderedQuantity, UnitPrice, TotalAmount, date]
    );
    res.status(201).json({ message: 'Order added', OrderID: result.insertId, TotalAmount });
  } catch (e) { next(e); }
});

router.get('/', auth, async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT o.*, c.CustomerName FROM orders o
       JOIN customers c ON o.CustomerID = c.CustomerID
       ORDER BY o.OrderID DESC`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const { CustomerID, ProductName, OrderedQuantity, UnitPrice, OrderDate } = req.body;
    const TotalAmount = parseFloat(OrderedQuantity) * parseFloat(UnitPrice);
    await db.query(
      'UPDATE orders SET CustomerID=?, ProductName=?, OrderedQuantity=?, UnitPrice=?, TotalAmount=?, OrderDate=? WHERE OrderID=?',
      [CustomerID, ProductName, OrderedQuantity, UnitPrice, TotalAmount, OrderDate, req.params.id]
    );
    res.json({ message: 'Order updated' });
  } catch (e) { next(e); }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    await db.query('DELETE FROM orders WHERE OrderID=?', [req.params.id]);
    res.json({ message: 'Order deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
