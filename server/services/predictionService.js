const calculateRisk = (temperature, humidity, rainfall) => {
    let risk = "LOW";
    let alerts = [];

    if (temperature > 40 && humidity < 30) {
        risk = "HIGH";
        alerts.push("Heatwave Warning: Extreme temperature detected.");
    } else if (temperature > 35) {
        risk = "MEDIUM";
        alerts.push("Moderate Heat Warning.");
    }

    if (rainfall > 80) {
        risk = "HIGH";
        alerts.push("Flood Risk: Severe rainfall detected.");
    } else if (rainfall > 50) {
        risk = risk === "HIGH" ? "HIGH" : "MEDIUM";
        alerts.push("Flash Flood Potential: Increased rainfall.");
    }

    if (temperature < 5) {
        risk = "MEDIUM";
        alerts.push("Cold Wave Warning: Extremely low temperature.");
    }

    return { risk, alerts };
};

module.exports = { calculateRisk };
