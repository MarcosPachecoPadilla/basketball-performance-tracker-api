const { sequelize, Team, Game, Statistics } = require('./index');

// Populate the database with sample data
async function seedDatabase() {
    try {
        // Reset tables before adding sample data
        await sequelize.sync({ force: true });

        // Create teams
        const teams = await Team.bulkCreate([
            {
                name: 'Elkins Eagles',
                season: '2026-2027'
            },
            {
                name: 'Charleston Tigers',
                season: '2026-2027'
            },
            {
                name: 'Fairmont Lions',
                season: '2026-2027'
            }
        ]);

        // Create games
        const games = await Game.bulkCreate([
            {
                teamId: teams[0].id,
                opponent: 'Charleston Tigers',
                date: '2026-11-10',
                result: 'win'
            },
            {
                teamId: teams[0].id,
                opponent: 'Fairmont Lions',
                date: '2026-11-15',
                result: 'loss'
            },
            {
                teamId: teams[1].id,
                opponent: 'Elkins Eagles',
                date: '2026-11-10',
                result: 'loss'
            },
            {
                teamId: teams[1].id,
                opponent: 'Fairmont Lions',
                date: '2026-11-20',
                result: 'win'
            },
            {
                teamId: teams[2].id,
                opponent: 'Elkins Eagles',
                date: '2026-11-15',
                result: 'win'
            },
            {
                teamId: teams[2].id,
                opponent: 'Charleston Tigers',
                date: '2026-11-20',
                result: 'loss'
            }
        ]);

        // Create player statistics
        await Statistics.bulkCreate([
            {
                gameId: games[0].id,
                playerName: 'Daniel Smith',
                points: 18,
                rebounds: 5,
                assists: 4,
                steals: 2,
                blocks: 0,
                turnovers: 2,
                minutesPlayed: 30
            },
            {
                gameId: games[0].id,
                playerName: 'James Wilson',
                points: 12,
                rebounds: 8,
                assists: 2,
                steals: 1,
                blocks: 2,
                turnovers: 1,
                minutesPlayed: 28
            },
            {
                gameId: games[1].id,
                playerName: 'Daniel Smith',
                points: 15,
                rebounds: 4,
                assists: 6,
                steals: 1,
                blocks: 0,
                turnovers: 3,
                minutesPlayed: 32
            },
            {
                gameId: games[1].id,
                playerName: 'James Wilson',
                points: 10,
                rebounds: 9,
                assists: 1,
                steals: 0,
                blocks: 3,
                turnovers: 2,
                minutesPlayed: 29
            },
            {
                gameId: games[2].id,
                playerName: 'Michael Brown',
                points: 21,
                rebounds: 3,
                assists: 5,
                steals: 2,
                blocks: 0,
                turnovers: 4,
                minutesPlayed: 34
            },
            {
                gameId: games[2].id,
                playerName: 'David Jones',
                points: 8,
                rebounds: 10,
                assists: 1,
                steals: 1,
                blocks: 2,
                turnovers: 2,
                minutesPlayed: 26
            },
            {
                gameId: games[3].id,
                playerName: 'Michael Brown',
                points: 24,
                rebounds: 4,
                assists: 7,
                steals: 3,
                blocks: 0,
                turnovers: 2,
                minutesPlayed: 35
            },
            {
                gameId: games[3].id,
                playerName: 'David Jones',
                points: 14,
                rebounds: 11,
                assists: 2,
                steals: 0,
                blocks: 3,
                turnovers: 1,
                minutesPlayed: 30
            },
            {
                gameId: games[4].id,
                playerName: 'Chris Miller',
                points: 19,
                rebounds: 6,
                assists: 3,
                steals: 2,
                blocks: 1,
                turnovers: 2,
                minutesPlayed: 31
            },
            {
                gameId: games[4].id,
                playerName: 'Ryan Davis',
                points: 16,
                rebounds: 7,
                assists: 4,
                steals: 1,
                blocks: 1,
                turnovers: 3,
                minutesPlayed: 33
            },
            {
                gameId: games[5].id,
                playerName: 'Chris Miller',
                points: 13,
                rebounds: 5,
                assists: 4,
                steals: 1,
                blocks: 0,
                turnovers: 3,
                minutesPlayed: 29
            },
            {
                gameId: games[5].id,
                playerName: 'Ryan Davis',
                points: 17,
                rebounds: 8,
                assists: 2,
                steals: 2,
                blocks: 1,
                turnovers: 2,
                minutesPlayed: 32
            }
        ]);

        console.log('Database seeded successfully.');
        console.log('Teams:', await Team.count());
        console.log('Games:', await Game.count());
        console.log('Statistics:', await Statistics.count());

    } catch (error) {
        console.error('Error seeding database:', error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

seedDatabase();