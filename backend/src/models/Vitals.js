const mongoose = require('mongoose');

const VitalsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  heartRate: { type: Number, default: null },
  systolic: { type: Number, default: null },
  diastolic: { type: Number, default: null },
  steps: { type: Number, default: 0 },
  calories: { type: Number, default: 0 },
  spo2: { type: Number, default: null },
  source: { type: String, enum: ['ble', 'manual'], default: 'ble' },
  bleDeviceId: { type: String },
  bleDeviceName: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Vitals', VitalsSchema);
