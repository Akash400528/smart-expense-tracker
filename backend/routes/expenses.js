const express = require('express');
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// POST /api/expenses - create expense for logged user
router.post('/', async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;

    if (!title || amount === undefined || amount === null || !category) {
      return res.status(400).json({ message: 'Title, amount, and category are required' });
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: 'Amount must be a positive number' });
    }

    const expenseData = {
      userId: req.userId,
      title: title.trim(),
      amount: numericAmount,
      category,
    };

    if (date) {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: 'Invalid date value' });
      }
      expenseData.date = parsedDate;
    }

    const expense = await Expense.create(expenseData);
    return res.status(201).json(expense);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Create expense error:', error);
    return res.status(500).json({ message: 'Server error while creating expense' });
  }
});

// GET /api/expenses - get all expenses of logged user sorted by date desc
router.get('/', async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.userId }).sort({
      date: -1,
      createdAt: -1,
    });
    return res.status(200).json(expenses);
  } catch (error) {
    console.error('Fetch expenses error:', error);
    return res.status(500).json({ message: 'Server error while fetching expenses' });
  }
});

// DELETE /api/expenses/:id - delete expense if belongs to user
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid expense ID' });
    }

    const deletedExpense = await Expense.findOneAndDelete({
      _id: id,
      userId: req.userId,
    });

    if (!deletedExpense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    return res.status(200).json({ message: 'Expense deleted', id: deletedExpense._id });
  } catch (error) {
    console.error('Delete expense error:', error);
    return res.status(500).json({ message: 'Server error while deleting expense' });
  }
});

module.exports = router;
