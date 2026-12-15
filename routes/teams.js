const express = require('express');
const { Team, Game } = require('../database');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/authorization');
const validateBody = require('../middleware/validateBody');

const router = express.Router();

const teamFields = {
    name: 'string',
    season: 'string'
};

// All team routes require authentication
router.use(requireAuth);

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
            return res.status(404).json({
                error: 'Team not found'
            });
        }

        res.json(team);
    } catch (error) {
        next(error);
    }
});

// Get all games belonging to a team
router.get('/:id/games', async (req, res, next) => {
    try {
        const team = await Team.findByPk(req.params.id);

        if (!team) {
            return res.status(404).json({
                error: 'Team not found'
            });
        }

        const games = await Game.findAll({
            where: { teamId: team.id }
        });

        res.json(games);
    } catch (error) {
        next(error);
    }
});

// Create a team
router.post('/', requireRole('coach'),
    validateBody(teamFields, ['name', 'season']),
    async (req, res, next) => {
        try {
            const team = await Team.create({
                name: req.body.name,
                season: req.body.season,
                coachId: req.user.id
            });

            res.status(201).json(team);
        } catch (error) {
            next(error);
        }
    }
);

// Update a team owned by the coach
router.put('/:id', requireRole('coach'),
    validateBody(teamFields), async (req, res, next) => {
        try {
            const team = await Team.findByPk(req.params.id);

            if (!team) {
                return res.status(404).json({
                    error: 'Team not found'
                });
            }

            if (team.coachId !== req.user.id) {
                return res.status(403).json({
                    error: 'You can only update your own teams'
                });
            }

            await team.update(req.body);
            res.json(team);
        } catch (error) {
            next(error);
        }
    }
);

// Delete a team owned by the coach
router.delete('/:id', requireRole('coach'),
    async (req, res, next) => {
        try {
            const team = await Team.findByPk(req.params.id);

            if (!team) {
                return res.status(404).json({
                    error: 'Team not found'
                });
            }

            if (team.coachId !== req.user.id) {
                return res.status(403).json({
                    error: 'You can only delete your own teams'
                });
            }

            await team.destroy();

            res.json({
                message: 'Team deleted successfully'
            });
        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;