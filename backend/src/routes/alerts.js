const express = require('express');
const router = express.Router();
const { Alert, Contact } = require('../models/index');
const { auth } = require('./auth');
const smsService = require('../services/smsService');
const emailService = require('../services/emailService');

// POST /api/alerts/trigger — dispatch emergency alert
router.post('/trigger', auth, async (req, res) => {
  try {
    const { type, message, heartRate } = req.body;

    // Get user's contacts
    const contacts = await Contact.find({ userId: req.user.id });
    const channels = [];

    for (const contact of contacts) {
      if (contact.phone) {
        await smsService.sendSMS(contact.phone, `🚨 SentinelCare Alert: ${message}`).catch(() => {});
        channels.push('sms');
      }
      if (contact.email) {
        await emailService.sendEmail(contact.email, 'SentinelCare Emergency Alert', message).catch(() => {});
        channels.push('email');
      }
    }

    const alert = new Alert({ userId: req.user.id, type, message, heartRate, channels });
    await alert.save();
    res.status(201).json(alert);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/alerts
router.get('/', auth, async (req, res) => {
  try {
    const alerts = await Alert.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20);
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/alerts/:id/acknowledge
router.patch('/:id/acknowledge', auth, async (req, res) => {
  try {
    const alert = await Alert.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { acknowledged: true },
      { new: true }
    );
    res.json(alert);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
