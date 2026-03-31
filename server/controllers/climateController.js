const axios = require('axios');
const RiskData = require('../models/RiskData');
const Incident = require('../models/Incident');
const { calculateRisk } = require('../services/predictionService');

// Premium Geospatial Simulation Fallback (Physical Geography Based)
const simulateRealisticTelemetry = (lat, lon, cityName) => {
    // Basic thermal gradient: Cold at poles, warm at equator
    const baseTemp = 28 - (Math.abs(lat) * 0.5); 
    // Altitude adjustment (Manali, Alps, Rockies)
    const altitudeEffect = cityName.toLowerCase().includes('manali') || cityName.toLowerCase().includes('hill') ? -25 : 0;
    const finalTemp = baseTemp + altitudeEffect + (Math.random() * 4 - 2);
    
    return {
        temperature: parseFloat(finalTemp.toFixed(1)),
        humidity: Math.min(100, Math.max(0, 50 + (Math.random() * 20 - 10))),
        rainfall: Math.random() > 0.8 ? Math.random() * 10 : 0,
        aqi: Math.round(40 + (Math.random() * 60)),
        isSimulated: true
    };
};

const getCoordinates = async (city) => {
    try {
        const response = await axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`, {
            headers: { 'User-Agent': 'ClimateTwin/1.0.0' }
        });
        if (response.data.results && response.data.results.length > 0) {
            const { latitude, longitude, name, country } = response.data.results[0];
            return { lat: latitude, lon: longitude, name: `${name}, ${country}` };
        }
        return null;
    } catch (error) {
        console.error('Geocoding error:', error.message);
        return null;
    }
};

const getClimateData = async (req, res) => {
    try {
        const { city = 'New Delhi' } = req.query;
        const coords = await getCoordinates(city);
        if (!coords) {
            return res.status(404).json({ message: 'Target location not found in geospatial index' });
        }

        const { lat, lon, name } = coords;
        let climateData;

        try {
            // Get Weather & Air Pollution from OpenWeatherMap
            const API_KEY = process.env.OPENWEATHERMAP_API_KEY;
            
            const [weatherRes, aqiRes] = await Promise.all([
                axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`),
                axios.get(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`)
            ]);

            const weather = weatherRes.data;
            const pollution = aqiRes.data.list[0];

            // Map OWM 1-5 scale to our 0-300 scale
            const aqiLevels = { 1: 30, 2: 70, 3: 130, 4: 210, 5: 350 };
            const finalAqi = aqiLevels[pollution.main.aqi] || 50;

            climateData = {
                temperature: weather.main.temp,
                humidity: weather.main.humidity,
                rainfall: weather.rain ? (weather.rain['1h'] || 0) : 0,
                aqi: finalAqi,
                isSimulated: false
            };
        } catch (apiError) {
            console.warn(`Weather API Error: ${apiError.message} - Using Simulator`);
            climateData = simulateRealisticTelemetry(lat, lon, name);
        }

        const { risk, alerts } = calculateRisk(climateData.temperature, climateData.humidity, climateData.rainfall);

        const newEntry = {
            city: name,
            ...climateData,
            risk,
            alerts,
            timestamp: new Date()
        };

        let history = [];
        try {
            await RiskData.create(newEntry);
            history = await RiskData.find({ city: name })
                .sort({ timestamp: -1 })
                .limit(10);
            // Reverse to ascending for the chart
            history = history.reverse();
        } catch (dbError) {
            console.error('Atlas database synchronization failed:', dbError.message);
        }

        res.status(200).json({ ...newEntry, history });
    } catch (error) {
        console.error('Critical telemetry synchronization error:', error.message);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const reportIncident = async (req, res) => {
    try {
        const { location, type, description, reportedBy } = req.body;
        const incident = await Incident.create({
            location, type, description, reportedBy, status: 'OPEN', timestamp: new Date()
        });
        res.status(201).json(incident);
    } catch (error) {
        res.status(500).json({ message: 'Incident persistence error' });
    }
};

const getAlerts = async (req, res) => {
    try {
        const activeAlerts = await RiskData.find({
            risk: { $in: ['MEDIUM', 'HIGH'] },
            timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        }).sort({ timestamp: -1 }).limit(10);
        res.status(200).json(activeAlerts);
    } catch (error) {
        res.status(500).json({ message: 'Alert telemetry fetch error' });
    }
};

module.exports = { getClimateData, reportIncident, getAlerts };

