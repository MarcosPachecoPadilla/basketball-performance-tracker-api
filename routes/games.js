const express = require('express');
const { Game, Team } = require('../database');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/authorization');
const validateBody = require('../middleware/validateBody');

const router = express.Router();

const gameFields = {
    teamId: 'id',
    opponent: 'string',
    date: 'date',
    result: 'result'
};

router.use(requireAuth);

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
            return res.status(404).json({
                error: 'Game not found'
            });
        }

        res.json(game);
    } catch (error) {
        next(error);
    }
});

// Create a game for a team owned by the coach
router.post('/', requireRole('coach'),
    validateBody(gameFields, ['teamId', 'opponent', 'date', 'result']),
    async (req, res, next) => {
        try {
            const team = await Team.findByPk(req.body.teamId);

            if (!team) {
                return res.status(400).json({
                    error: 'Invalid teamId'
                });
            }

            if (team.coachId !== req.user.id) {
                return res.status(403).json({
                    error: 'You can only create games for your own teams'
                });
            }

            const game = await Game.create(req.body);
            res.status(201).json(game);
        } catch (error) {
            next(error);
        }
    }
);

// Update a game belonging to the coach
router.put('/:id', requireRole('coach'),
    validateBody(gameFields), async (req, res, next) => {
        try {
            const game = await Game.findByPk(req.params.id);

            if (!game) {
                return res.status(404).json({
                    error: 'Game not found'
                });
            }

            const team = await Team.findByPk(game.teamId);

            if (!team || team.coachId !== req.user.id) {
                return res.status(403).json({
                    error: 'You can only update games for your own teams'
                });
            }

            if (req.body.teamId !== undefined) {
                const newTeam = await Team.findByPk(req.body.teamId);

                if (!newTeam) {
                    return res.status(400).json({
                        error: 'Invalid teamId'
                    });
                }

                if (newTeam.coachId !== req.user.id) {
                    return res.status(403).json({
                        error: 'You can only assign games to your own teams'
                    });
                }
            }

            await game.update(req.body);
            res.json(game);
        } catch (error) {
            next(error);
        }
    }
);

// Delete a game belonging to the coach
router.delete('/:id', requireRole('coach'),
    async (req, res, next) => {
        try {
            const game = await Game.findByPk(req.params.id);

            if (!game) {
                return res.status(404).json({
                    error: 'Game not found'
                });
            }

            const team = await Team.findByPk(game.teamId);

            if (!team || team.coachId !== req.user.id) {
                return res.status(403).json({
                    error: 'You can only delete games for your own teams'
                });
            }

            await game.destroy();

            res.json({
                message: 'Game deleted successfully'
            });
        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;