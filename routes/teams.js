const express = require('express');
const { Team } = require('../database');
const validateBody = require('../middleware/validateBody');

const router = express.Router();

const teamFields = {
    name: 'string',
    season: 'string'
};

// Get all teams
router.get('/', async (req, res, next) => {
    try {
        const teams = await Team.findAll();
        res.json(teams);
    } catch (error) {
        next(error);
    }
});

// Get a team by ID
router.get('/:id', async (req, res, next) => {
    try {
        const team = await Team.findByPk(req.params.id);

        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        res.json(team);
    } catch (error) {
        next(error);
    }
});

// Create a team
router.post('/', validateBody(teamFields), async (req, res, next) => {
    try {
        const team = await Team.create(req.body);
        res.status(201).json(team);
    } catch (error) {
        next(error);
    }
});

// Update a team
router.put('/:id', validateBody(teamFields), async (req, res, next) => {
    try {
        const team = await Team.findByPk(req.params.id);

        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        await team.update(req.body);
        res.json(team);
    } catch (error) {
        next(error);
    }
});

// Delete a team
router.delete('/:id', async (req, res, next) => {
    try {
        const team = await Team.findByPk(req.params.id);

        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        await team.destroy();
        res.json({ message: 'Team deleted successfully' });
    } catch (error) {
        next(error);
    }
});

module.exports = router;