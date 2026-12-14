const express = require('express');
const { Statistics, Game } = require('../database');
const validateBody = require('../middleware/validateBody');

const router = express.Router();

const statisticsFields = {
    gameId: 'integer',
    playerName: 'string',
    points: 'integer',
    rebounds: 'integer',
    assists: 'integer',
    steals: 'integer',
    blocks: 'integer',
    turnovers: 'integer',
    minutesPlayed: 'integer'
};

// Get all statistics
router.get('/', async (req, res, next) => {
    try {
        const statistics = await Statistics.findAll();
        res.json(statistics);
    } catch (error) {
        next(error);
    }
});

// Get a statistics record by ID
router.get('/:id', async (req, res, next) => {
    try {
        const statistics = await Statistics.findByPk(req.params.id);

        if (!statistics) {
            return res.status(404).json({ error: 'Statistics not found' });
        }

        res.json(statistics);
    } catch (error) {
        next(error);
    }
});

// Create a statistics record
router.post('/', validateBody(statisticsFields), async (req, res, next) => {
    try {
        const game = await Game.findByPk(req.body.gameId);

        if (!game) {
            return res.status(400).json({ error: 'Invalid gameId' });
        }

        const statistics = await Statistics.create(req.body);
        res.status(201).json(statistics);
    } catch (error) {
        next(error);
    }
});

// Update a statistics record
router.put('/:id', validateBody(statisticsFields), async (req, res, next) => {
    try {
        const statistics = await Statistics.findByPk(req.params.id);

        if (!statistics) {
            return res.status(404).json({ error: 'Statistics not found' });
        }

        if (req.body.gameId !== undefined) {
            const game = await Game.findByPk(req.body.gameId);

            if (!game) {
                return res.status(400).json({ error: 'Invalid gameId' });
            }
        }

        await statistics.update(req.body);
        res.json(statistics);
    } catch (error) {
        next(error);
    }
});

// Delete a statistics record
router.delete('/:id', async (req, res, next) => {
    try {
        const statistics = await Statistics.findByPk(req.params.id);

        if (!statistics) {
            return res.status(404).json({ error: 'Statistics not found' });
        }

        await statistics.destroy();
        res.json({ message: 'Statistics deleted successfully' });
    } catch (error) {
        next(error);
    }
});

module.exports = router;