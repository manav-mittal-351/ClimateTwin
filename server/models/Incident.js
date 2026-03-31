const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
    location: { type: String, required: true },
    type: { type: String, enum: ['WATERLOGGING', 'HEAT_ZONE', 'POLLUTION_PEAK', 'OTHER'], required: true },
    description: { type: String, required: true },
    reportedBy: { type: String, default: 'Anonymous' },
    status: { type: String, enum: ['OPEN', 'RESOLVED'], default: 'OPEN' },
    timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Incident', incidentSchema);
