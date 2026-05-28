const express = require('express');
const db = require('../db');
const router = express.Router();

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized' });
  next();
};

// Daily customer order report
router.get('/daily-orders', auth, async (req, res, next) => {
  try {
    const { date } = req.query;
    const reportDate = date || new Date().toISOString().split('T')[0];
    const [rows] = await db.query(
      `SELECT o.OrderID, c.CustomerName, c.PhoneNumber, c.Address,
              o.ProductName, o.OrderedQuantity, o.UnitPrice, o.TotalAmount, o.OrderDate
       FROM orders o
       JOIN customers c ON o.CustomerID = c.CustomerID
       WHERE o.OrderDate = ?
       ORDER BY o.OrderID DESC`,
      [reportDate]
    );
    res.json({ date: reportDate, orders: rows });
  } catch (e) { next(e); }
});

// Payment status report
router.get('/payment-status', auth, async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT c.CustomerName, o.ProductName, p.PaymentAmount, p.PaymentDate, p.PaymentMethod
       FROM payments p
       JOIN orders o ON p.OrderID = o.OrderID
       JOIN customers c ON o.CustomerID = c.CustomerID
       ORDER BY p.PaymentDate DESC`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

module.exports = router;
