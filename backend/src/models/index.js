const mongoose = require('mongoose');

const RiskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  riskScore: { type: Number, required: true }, // 0-1
  riskLevel: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'low' },
  anomalies: [String],
  recommendations: [String],
}, { timestamps: true });

const AlertSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true },
  message: { type: String, required: true },
  heartRate: Number,
  channels: [String],
  acknowledged: { type: Boolean, default: false },
}, { timestamps: true });

const ContactSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  relationship: { type: String },
}, { timestamps: true });

module.exports = {
  RiskAssessment: mongoose.model('RiskAssessment', RiskSchema),
  Alert: mongoose.model('Alert', AlertSchema),
  Contact: mongoose.model('Contact', ContactSchema),
};
