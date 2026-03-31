const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Simple Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Simple Routes
const climateRoutes = require('./routes/climateRoutes');

app.use('/api/climate', climateRoutes);

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/climatetwin').then(() => {
  console.log('Connected to MongoDB Atlas Cluster');
}).catch((err) => {
  console.error('MongoDB Connection Error:', err);
});

app.get('/', (req, res) => {
  res.send('ClimateTwin API is running');
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
