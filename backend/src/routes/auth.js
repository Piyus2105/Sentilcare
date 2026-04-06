const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'sentinelcare_secret');
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};
router.auth = auth;

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, age, weightKg, heightCm } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already registered' });
    const user = new User({ name, email, passwordHash: password, age, weightKg, heightCm });
    await user.save();
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'sentinelcare_secret', { expiresIn: '30d' });
    res.status(201).json({ token, user: { id: user._id, name, email, age, weightKg, heightCm } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'sentinelcare_secret', { expiresIn: '30d' });
    res.json({ token, user: { id: user._id, name: user.name, email, age: user.age, weightKg: user.weightKg, heightCm: user.heightCm } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
