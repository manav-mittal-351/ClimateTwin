const express = require('express');
const router = express.Router();
const climateController = require('../controllers/climateController');

router.get('/', climateController.getClimateData);
router.post('/report', climateController.reportIncident);
router.get('/alerts', climateController.getAlerts);

module.exports = router;
