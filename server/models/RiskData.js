const mongoose = require('mongoose');

const riskDataSchema = new mongoose.Schema({
    city: { type: String, required: true },
    temperature: { type: Number, required: true },
    humidity: { type: Number, required: true },
    rainfall: { type: Number, required: true },
    aqi: { type: Number, default: 0 },
    risk: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'LOW' },
    alerts: [String],
    timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('RiskData', riskDataSchema);
