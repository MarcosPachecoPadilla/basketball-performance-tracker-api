process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../server');
const { sequelize, Team, Game } = require('../database');

let team;
let game;

// Prepare a separate database before each test
beforeEach(async () => {
    await sequelize.sync({ force: true });

    team = await Team.create({
        name: 'Test Team',
        season: '2026-2027'
    });

    game = await Game.create({
        teamId: team.id,
        opponent: 'Test Opponent',
        date: '2026-11-10',
        result: 'win'
    });
});

// Close the database after all tests
afterAll(async () => {
    await sequelize.close();
});

// Team tests
describe('Teams API', () => {
    test('Create a team successfully', async () => {
        const response = await request(app)
            .post('/api/teams')
            .send({
                name: 'Elkins Eagles',
                season: '2026-2027'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.name).toBe('Elkins Eagles');
    });

    test('Reject a team without a name', async () => {
        const response = await request(app)
            .post('/api/teams')
            .send({
                season: '2026-2027'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.error).toBeDefined();
    });
});

// Game tests
describe('Games API', () => {
    test('Create a game successfully', async () => {
        const response = await request(app)
            .post('/api/games')
            .send({
                teamId: team.id,
                opponent: 'Charleston Tigers',
                date: '2026-11-15',
                result: 'win'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.opponent).toBe('Charleston Tigers');
    });

    test('Reject a game with an invalid team ID', async () => {
        const response = await request(app)
            .post('/api/games')
            .send({
                teamId: 999,
                opponent: 'Charleston Tigers',
                date: '2026-11-15',
                result: 'win'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.error).toBe('Invalid teamId');
    });
});

// Statistics tests
describe('Statistics API', () => {
    test('Create statistics successfully', async () => {
        const response = await request(app)
            .post('/api/statistics')
            .send({
                gameId: game.id,
                playerName: 'Daniel Smith',
                points: 20,
                rebounds: 5,
                assists: 4,
                steals: 2,
                blocks: 1,
                turnovers: 2,
                minutesPlayed: 30
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.points).toBe(20);
    });

    test('Reject statistics with negative points', async () => {
        const response = await request(app)
            .post('/api/statistics')
            .send({
                gameId: game.id,
                playerName: 'Daniel Smith',
                points: -5
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.error).toBeDefined();
    });
});