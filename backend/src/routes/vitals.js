const express = require('express');
const router = express.Router();
const Vitals = require('../models/Vitals');
const { auth } = require('./auth');

// POST /api/vitals — save a vitals reading
router.post('/', auth, async (req, res) => {
  try {
    const vitals = new Vitals({ userId: req.user.id, ...req.body });
    await vitals.save();
    res.status(201).json(vitals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/vitals — paginated history
router.get('/', auth, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 50;
  try {
    const vitals = await Vitals.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await Vitals.countDocuments({ userId: req.user.id });
    res.json({ vitals, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
