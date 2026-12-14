const express = require('express');
require('dotenv').config();

const { sequelize } = require('./database');

const teamRoutes = require('./routes/teams');
const gameRoutes = require('./routes/games');
const statisticsRoutes = require('./routes/statistics');

const logger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(logger);
app.use(express.json());

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to the Basketball Performance Tracker API'
    });
});

// API routes
app.use('/api/teams', teamRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/statistics', statisticsRoutes);

// Handle endpoints that do not exist
app.use((req, res) => {
    res.status(404).json({
        error: 'Endpoint not found'
    });
});

// Error handling middleware
app.use(errorHandler);

// Connect to the database and start the server
async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('Database connection successful.');

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Unable to start server:', error.message);
        process.exitCode = 1;
    }
}

if (require.main === module) {
    startServer();
}

module.exports = app;