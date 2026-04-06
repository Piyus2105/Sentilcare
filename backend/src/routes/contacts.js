const express = require('express');
const router = express.Router();
const { Contact } = require('../models/index');
const { auth } = require('./auth');

router.get('/', auth, async (req, res) => {
  const contacts = await Contact.find({ userId: req.user.id });
  res.json(contacts);
});

router.post('/', auth, async (req, res) => {
  const contact = new Contact({ userId: req.user.id, ...req.body });
  await contact.save();
  res.status(201).json(contact);
});

router.put('/:id', auth, async (req, res) => {
  const contact = await Contact.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id }, req.body, { new: true }
  );
  res.json(contact);
});

router.delete('/:id', auth, async (req, res) => {
  await Contact.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  res.json({ success: true });
});

module.exports = router;
