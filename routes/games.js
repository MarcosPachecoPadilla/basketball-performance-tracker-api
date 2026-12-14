const express = require('express');
const { Game, Team } = require('../database');
const validateBody = require('../middleware/validateBody');

const router = express.Router();

const gameFields = {
    teamId: 'integer',
    opponent: 'string',
    date: 'string',
    result: 'string'
};

// Get all games
router.get('/', async (req, res, next) => {
    try {
        const games = await Game.findAll();
        res.json(games);
    } catch (error) {
        next(error);
    }
});

// Get a game by ID
router.get('/:id', async (req, res, next) => {
    try {
        const game = await Game.findByPk(req.params.id);

        if (!game) {
            return res.status(404).json({ error: 'Game not found' });
        }

        res.json(game);
    } catch (error) {
        next(error);
    }
});

// Create a game
router.post('/', validateBody(gameFields), async (req, res, next) => {
    try {
        const team = await Team.findByPk(req.body.teamId);

        if (!team) {
            return res.status(400).json({ error: 'Invalid teamId' });
        }

        const game = await Game.create(req.body);
        res.status(201).json(game);
    } catch (error) {
        next(error);
    }
});

// Update a game
router.put('/:id', validateBody(gameFields), async (req, res, next) => {
    try {
        const game = await Game.findByPk(req.params.id);

        if (!game) {
            return res.status(404).json({ error: 'Game not found' });
        }

        if (req.body.teamId !== undefined) {
            const team = await Team.findByPk(req.body.teamId);

            if (!team) {
                return res.status(400).json({ error: 'Invalid teamId' });
            }
        }

        await game.update(req.body);
        res.json(game);
    } catch (error) {
        next(error);
    }
});

// Delete a game
router.delete('/:id', async (req, res, next) => {
    try {
        const game = await Game.findByPk(req.params.id);

        if (!game) {
            return res.status(404).json({ error: 'Game not found' });
        }

        await game.destroy();
        res.json({ message: 'Game deleted successfully' });
    } catch (error) {
        next(error);
    }
});

module.exports = router;