import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    withCredentials: true
});

export const getClimateData = async (city) => {
    try {
        const response = await api.get(`/climate?city=${encodeURIComponent(city)}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching climate data:', error);
        return null;
    }
};

export const getAlerts = async () => {
    try {
        const response = await api.get('/climate/alerts');
        return response.data;
    } catch (error) {
        console.error('Error fetching alerts:', error);
        return [];
    }
};

export const reportIncident = async (incidentData) => {
    try {
        const response = await api.post('/climate/report', incidentData);
        return response.data;
    } catch (error) {
        console.error('Error reporting incident:', error);
        return null;
    }
};

export default api;
