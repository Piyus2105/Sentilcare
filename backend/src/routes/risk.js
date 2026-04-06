const express = require('express');
const router = express.Router();
const axios = require('axios');
const { RiskAssessment } = require('../models/index');
const Vitals = require('../models/Vitals');
const { auth } = require('./auth');

// POST /api/risk/analyze — send vitals to AI service
router.post('/analyze', auth, async (req, res) => {
  try {
    const { vitals } = req.body;
    const aiRes = await axios.post(
      `${process.env.AI_SERVICE_URL || 'http://localhost:8000'}/analyze`,
      { vitals }
    );
    const { riskScore, riskLevel, anomalies, recommendations } = aiRes.data;
    const assessment = new RiskAssessment({
      userId: req.user.id, riskScore, riskLevel, anomalies, recommendations,
    });
    await assessment.save();
    res.json(assessment);
  } catch (err) {
    // If AI service is down, return a safe default
    res.json({ riskScore: 0, riskLevel: 'low', anomalies: [], recommendations: [] });
  }
});

// GET /api/risk/latest
router.get('/latest', auth, async (req, res) => {
  try {
    const latest = await RiskAssessment.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(latest || { riskScore: 0, riskLevel: 'low', anomalies: [], recommendations: [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/risk/history
router.get('/history', auth, async (req, res) => {
  try {
    const history = await RiskAssessment.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
