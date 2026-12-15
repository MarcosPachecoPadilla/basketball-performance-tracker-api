const express = require('express');
const { Statistics, Game, Team, User } = require('../database');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/authorization');
const validateBody = require('../middleware/validateBody');

const router = express.Router();

const statisticsFields = {
    gameId: 'id',
    playerId: 'id',
    points: 'integer',
    rebounds: 'integer',
    assists: 'integer',
    steals: 'integer',
    blocks: 'integer',
    turnovers: 'integer',
    minutesPlayed: 'integer'
};

router.use(requireAuth);

// Find the games belonging to a coach
async function getCoachGameIds(coachId) {
    const teams = await Team.findAll({
        where: { coachId: coachId }
    });

    const teamIds = teams.map(team => team.id);

    const games = await Game.findAll({
        where: { teamId: teamIds }
    });

    return games.map(game => game.id);
}

// Check if a coach owns the team associated with a game
async function ownsGame(gameId, coachId) {
    const game = await Game.findByPk(gameId);

    if (!game) {
        return false;
    }

    const team = await Team.findByPk(game.teamId);

    return team !== null && team.coachId === coachId;
}

// Get statistics based on the user's permissions
router.get('/', async (req, res, next) => {
    try {
        let statistics;

        if (req.user.role === 'player') {
            statistics = await Statistics.findAll({
                where: { playerId: req.user.id }
            });
        } else {
            const gameIds = await getCoachGameIds(req.user.id);

            statistics = await Statistics.findAll({
                where: { gameId: gameIds }
            });
        }

        res.json(statistics);
    } catch (error) {
        next(error);
    }
});

// Calculate a player's average statistics
router.get('/player/:id/averages', async (req, res, next) => {
    try {
        const playerId = Number(req.params.id);

        if (!Number.isSafeInteger(playerId) || playerId < 1) {
            return res.status(400).json({
                error: 'Invalid playerId'
            });
        }

        let statistics;

        if (req.user.role === 'player') {
            if (playerId !== req.user.id) {
                return res.status(403).json({
                    error: 'You can only view your own averages'
                });
            }

            statistics = await Statistics.findAll({
                where: { playerId: playerId }
            });
        } else {
            const gameIds = await getCoachGameIds(req.user.id);

            statistics = await Statistics.findAll({
                where: {
                    playerId: playerId,
                    gameId: gameIds
                }
            });
        }

        if (statistics.length === 0) {
            return res.status(404).json({
                error: 'No statistics found for this player'
            });
        }

        let points = 0;
        let rebounds = 0;
        let assists = 0;

        for (const record of statistics) {
            points += record.points;
            rebounds += record.rebounds;
            assists += record.assists;
        }

        const gamesPlayed = statistics.length;

        res.json({
            playerId: playerId,
            gamesPlayed: gamesPlayed,
            averagePoints: Number((points / gamesPlayed).toFixed(2)),
            averageRebounds: Number((rebounds / gamesPlayed).toFixed(2)),
            averageAssists: Number((assists / gamesPlayed).toFixed(2))
        });
    } catch (error) {
        next(error);
    }
});

// Get a statistics record by ID
router.get('/:id', async (req, res, next) => {
    try {
        const statistics = await Statistics.findByPk(req.params.id);

        if (!statistics) {
            return res.status(404).json({
                error: 'Statistics not found'
            });
        }

        if (req.user.role === 'player' &&
            statistics.playerId !== req.user.id) {
            return res.status(403).json({
                error: 'You can only view your own statistics'
            });
        }

        if (req.user.role === 'coach' &&
            !(await ownsGame(statistics.gameId, req.user.id))) {
            return res.status(403).json({
                error: 'You can only view statistics for your own teams'
            });
        }

        res.json(statistics);
    } catch (error) {
        next(error);
    }
});

// Create statistics
router.post('/', requireRole('coach'),
    validateBody(statisticsFields, ['gameId', 'playerId']),
    async (req, res, next) => {
        try {
            const game = await Game.findByPk(req.body.gameId);

            if (!game) {
                return res.status(400).json({
                    error: 'Invalid gameId'
                });
            }

            if (!(await ownsGame(game.id, req.user.id))) {
                return res.status(403).json({
                    error: 'You can only create statistics for your own teams'
                });
            }

            const player = await User.findByPk(req.body.playerId);

            if (!player || player.role !== 'player') {
                return res.status(400).json({
                    error: 'Invalid playerId'
                });
            }

            const statistics = await Statistics.create(req.body);
            res.status(201).json(statistics);
        } catch (error) {
            next(error);
        }
    }
);

// Update statistics
router.put('/:id', requireRole('coach'),
    validateBody(statisticsFields), async (req, res, next) => {
        try {
            const statistics = await Statistics.findByPk(req.params.id);

            if (!statistics) {
                return res.status(404).json({
                    error: 'Statistics not found'
                });
            }

            if (!(await ownsGame(statistics.gameId, req.user.id))) {
                return res.status(403).json({
                    error: 'You can only update statistics for your own teams'
                });
            }

            if (req.body.gameId !== undefined) {
                const game = await Game.findByPk(req.body.gameId);

                if (!game) {
                    return res.status(400).json({
                        error: 'Invalid gameId'
                    });
                }

                if (!(await ownsGame(game.id, req.user.id))) {
                    return res.status(403).json({
                        error: 'You can only assign statistics to your own games'
                    });
                }
            }

            if (req.body.playerId !== undefined) {
                const player = await User.findByPk(req.body.playerId);

                if (!player || player.role !== 'player') {
                    return res.status(400).json({
                        error: 'Invalid playerId'
                    });
                }
            }

            await statistics.update(req.body);
            res.json(statistics);
        } catch (error) {
            next(error);
        }
    }
);

// Delete statistics
router.delete('/:id', requireRole('coach'),
    async (req, res, next) => {
        try {
            const statistics = await Statistics.findByPk(req.params.id);

            if (!statistics) {
                return res.status(404).json({
                    error: 'Statistics not found'
                });
            }

            if (!(await ownsGame(statistics.gameId, req.user.id))) {
                return res.status(403).json({
                    error: 'You can only delete statistics for your own teams'
                });
            }

            await statistics.destroy();

            res.json({
                message: 'Statistics deleted successfully'
            });
        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;