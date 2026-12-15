process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'basketball-api-test-secret';
process.env.JWT_EXPIRES_IN = '1h';

const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../server');
const { sequelize, User, Team, Game, Statistics } = require('../database');

let coach;
let otherCoach;
let player;
let otherPlayer;
let team;
let otherTeam;
let game;
let otherGame;
let statistics;
let otherStatistics;
let coachToken;
let playerToken;
let hashedPassword;

// Prepare test data
beforeAll(async () => {
    hashedPassword = await bcrypt.hash('password123', 4);
});

// Reset the test database before each test
beforeEach(async () => {
    await sequelize.sync({ force: true });

    coach = await User.create({
        name: 'Test Coach',
        email: 'coach@example.com',
        password: hashedPassword,
        role: 'coach'
    });

    otherCoach = await User.create({
        name: 'Other Coach',
        email: 'othercoach@example.com',
        password: hashedPassword,
        role: 'coach'
    });

    player = await User.create({
        name: 'Test Player',
        email: 'player@example.com',
        password: hashedPassword,
        role: 'player'
    });

    otherPlayer = await User.create({
        name: 'Other Player',
        email: 'otherplayer@example.com',
        password: hashedPassword,
        role: 'player'
    });

    team = await Team.create({
        name: 'Elkins Eagles',
        season: '2026-2027',
        coachId: coach.id
    });

    otherTeam = await Team.create({
        name: 'Charleston Tigers',
        season: '2026-2027',
        coachId: otherCoach.id
    });

    game = await Game.create({
        teamId: team.id,
        opponent: 'Charleston Tigers',
        date: '2026-11-10',
        result: 'win'
    });

    otherGame = await Game.create({
        teamId: otherTeam.id,
        opponent: 'Elkins Eagles',
        date: '2026-11-10',
        result: 'loss'
    });

    statistics = await Statistics.create({
        gameId: game.id,
        playerId: player.id,
        points: 18,
        rebounds: 5,
        assists: 4
    });

    otherStatistics = await Statistics.create({
        gameId: otherGame.id,
        playerId: otherPlayer.id,
        points: 12,
        rebounds: 6,
        assists: 3
    });

    const coachLogin = await request(app)
        .post('/api/auth/login')
        .send({
            email: coach.email,
            password: 'password123'
        });

    coachToken = coachLogin.body.token;

    const playerLogin = await request(app)
        .post('/api/auth/login')
        .send({
            email: player.email,
            password: 'password123'
        });

    playerToken = playerLogin.body.token;
});

afterAll(async () => {
    await sequelize.close();
});

// Authentication tests
describe('Authentication API', () => {
    test('Register a new player successfully', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Alex Johnson',
                email: 'alex@example.com',
                password: 'password123'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.user.role).toBe('player');
        expect(response.body.user.password).toBeUndefined();
    });

    test('Reject registration with an existing email', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Duplicate Player',
                email: player.email,
                password: 'password123'
            });

        expect(response.statusCode).toBe(409);
    });

    test('Reject registration as a coach', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'New Coach',
                email: 'newcoach@example.com',
                password: 'password123',
                role: 'coach'
            });

        expect(response.statusCode).toBe(400);
    });

    test('Login successfully and receive a token', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: player.email,
                password: 'password123'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.token).toBeDefined();
        expect(response.body.user.role).toBe('player');
    });

    test('Reject login with an incorrect password', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: player.email,
                password: 'wrongpassword'
            });

        expect(response.statusCode).toBe(401);
    });

    test('Logout successfully and invalidate the token', async () => {
        const response = await request(app)
            .post('/api/auth/logout')
            .set('Authorization', `Bearer ${playerToken}`);

        expect(response.statusCode).toBe(200);

        const secondResponse = await request(app)
            .get('/api/teams')
            .set('Authorization', `Bearer ${playerToken}`);

        expect(secondResponse.statusCode).toBe(401);
    });

    test('Reject requests without a token', async () => {
        const response = await request(app)
            .get('/api/teams');

        expect(response.statusCode).toBe(401);
    });

    test('Reject requests with an invalid token', async () => {
        const response = await request(app)
            .get('/api/teams')
            .set('Authorization', 'Bearer invalid-token');

        expect(response.statusCode).toBe(401);
    });
});

// Teams tests
describe('Teams API', () => {
    test('Coach can create, read, update and delete a team', async () => {
        const created = await request(app)
            .post('/api/teams')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({
                name: 'Morgantown Hawks',
                season: '2026-2027'
            });

        expect(created.statusCode).toBe(201);
        expect(created.body.coachId).toBe(coach.id);

        const id = created.body.id;

        const found = await request(app)
            .get(`/api/teams/${id}`)
            .set('Authorization', `Bearer ${coachToken}`);

        expect(found.statusCode).toBe(200);

        const updated = await request(app)
            .put(`/api/teams/${id}`)
            .set('Authorization', `Bearer ${coachToken}`)
            .send({ season: '2027-2028' });

        expect(updated.statusCode).toBe(200);
        expect(updated.body.season).toBe('2027-2028');

        const deleted = await request(app)
            .delete(`/api/teams/${id}`)
            .set('Authorization', `Bearer ${coachToken}`);

        expect(deleted.statusCode).toBe(200);
        expect(await Team.findByPk(id)).toBeNull();
    });

    test('Reject a team without a name', async () => {
        const response = await request(app)
            .post('/api/teams')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({ season: '2026-2027' });

        expect(response.statusCode).toBe(400);
    });

    test('Player cannot create a team', async () => {
        const response = await request(app)
            .post('/api/teams')
            .set('Authorization', `Bearer ${playerToken}`)
            .send({
                name: 'Test Team',
                season: '2026-2027'
            });

        expect(response.statusCode).toBe(403);
    });

    test('Coach cannot update another coach team', async () => {
        const response = await request(app)
            .put(`/api/teams/${otherTeam.id}`)
            .set('Authorization', `Bearer ${coachToken}`)
            .send({ name: 'Updated Team' });

        expect(response.statusCode).toBe(403);
    });

    test('Get all games belonging to a team', async () => {
        const response = await request(app)
            .get(`/api/teams/${team.id}/games`)
            .set('Authorization', `Bearer ${coachToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.length).toBe(1);
        expect(response.body[0].teamId).toBe(team.id);
    });
});

// Games tests
describe('Games API', () => {
    test('Coach can create, read, update and delete a game', async () => {
        const created = await request(app)
            .post('/api/games')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({
                teamId: team.id,
                opponent: 'Fairmont Lions',
                date: '2026-11-20',
                result: 'win'
            });

        expect(created.statusCode).toBe(201);

        const id = created.body.id;

        const found = await request(app)
            .get(`/api/games/${id}`)
            .set('Authorization', `Bearer ${coachToken}`);

        expect(found.statusCode).toBe(200);

        const updated = await request(app)
            .put(`/api/games/${id}`)
            .set('Authorization', `Bearer ${coachToken}`)
            .send({ result: 'loss' });

        expect(updated.statusCode).toBe(200);
        expect(updated.body.result).toBe('loss');

        const deleted = await request(app)
            .delete(`/api/games/${id}`)
            .set('Authorization', `Bearer ${coachToken}`);

        expect(deleted.statusCode).toBe(200);
        expect(await Game.findByPk(id)).toBeNull();
    });

    test('Reject a game with an invalid team ID', async () => {
        const response = await request(app)
            .post('/api/games')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({
                teamId: 999,
                opponent: 'Test Team',
                date: '2026-11-20',
                result: 'win'
            });

        expect(response.statusCode).toBe(400);
    });

    test('Coach cannot create games for another team', async () => {
        const response = await request(app)
            .post('/api/games')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({
                teamId: otherTeam.id,
                opponent: 'Test Team',
                date: '2026-11-20',
                result: 'win'
            });

        expect(response.statusCode).toBe(403);
    });

    test('Coach cannot move a game to another coach team', async () => {
        const response = await request(app)
            .put(`/api/games/${game.id}`)
            .set('Authorization', `Bearer ${coachToken}`)
            .send({ teamId: otherTeam.id });

        expect(response.statusCode).toBe(403);
    });
});

// Statistics tests
describe('Statistics API', () => {
    test('Coach can create, read, update and delete statistics', async () => {
        const created = await request(app)
            .post('/api/statistics')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({
                gameId: game.id,
                playerId: otherPlayer.id,
                points: 15,
                rebounds: 5,
                assists: 3
            });

        expect(created.statusCode).toBe(201);

        const id = created.body.id;

        const found = await request(app)
            .get(`/api/statistics/${id}`)
            .set('Authorization', `Bearer ${coachToken}`);

        expect(found.statusCode).toBe(200);

        const updated = await request(app)
            .put(`/api/statistics/${id}`)
            .set('Authorization', `Bearer ${coachToken}`)
            .send({ points: 20 });

        expect(updated.statusCode).toBe(200);
        expect(updated.body.points).toBe(20);

        const deleted = await request(app)
            .delete(`/api/statistics/${id}`)
            .set('Authorization', `Bearer ${coachToken}`);

        expect(deleted.statusCode).toBe(200);
        expect(await Statistics.findByPk(id)).toBeNull();
    });

    test('Reject statistics with negative points', async () => {
        const response = await request(app)
            .post('/api/statistics')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({
                gameId: game.id,
                playerId: otherPlayer.id,
                points: -5
            });

        expect(response.statusCode).toBe(400);
    });

    test('Reject statistics with incorrect data types', async () => {
        const response = await request(app)
            .post('/api/statistics')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({
                gameId: game.id,
                playerId: otherPlayer.id,
                points: 'twenty'
            });

        expect(response.statusCode).toBe(400);
    });

    test('Reject statistics with a missing player ID', async () => {
        const response = await request(app)
            .post('/api/statistics')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({
                gameId: game.id,
                points: 20
            });

        expect(response.statusCode).toBe(400);
    });

    test('Reject statistics with an invalid game ID', async () => {
        const response = await request(app)
            .post('/api/statistics')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({
                gameId: 999,
                playerId: player.id,
                points: 20
            });

        expect(response.statusCode).toBe(400);
    });

    test('Reject statistics with an invalid player ID', async () => {
        const response = await request(app)
            .post('/api/statistics')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({
                gameId: game.id,
                playerId: 999,
                points: 20
            });

        expect(response.statusCode).toBe(400);
    });

    test('Reject duplicate statistics', async () => {
        const response = await request(app)
            .post('/api/statistics')
            .set('Authorization', `Bearer ${coachToken}`)
            .send({
                gameId: game.id,
                playerId: player.id,
                points: 20
            });

        expect(response.statusCode).toBe(409);
    });

    test('Reject updates that create duplicate statistics', async () => {
        const record = await Statistics.create({
            gameId: game.id,
            playerId: otherPlayer.id,
            points: 10
        });

        const response = await request(app)
            .put(`/api/statistics/${record.id}`)
            .set('Authorization', `Bearer ${coachToken}`)
            .send({ playerId: player.id });

        expect(response.statusCode).toBe(409);
    });

    test('Player can only retrieve their own statistics', async () => {
        const response = await request(app)
            .get('/api/statistics')
            .set('Authorization', `Bearer ${playerToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.length).toBe(1);
        expect(response.body[0].playerId).toBe(player.id);
    });

    test('Player cannot view another player statistics', async () => {
        const response = await request(app)
            .get(`/api/statistics/${otherStatistics.id}`)
            .set('Authorization', `Bearer ${playerToken}`);

        expect(response.statusCode).toBe(403);
    });

    test('Player cannot update statistics', async () => {
        const response = await request(app)
            .put(`/api/statistics/${statistics.id}`)
            .set('Authorization', `Bearer ${playerToken}`)
            .send({ points: 50 });

        expect(response.statusCode).toBe(403);
    });

    test('Coach can only retrieve statistics for their own teams', async () => {
        const response = await request(app)
            .get('/api/statistics')
            .set('Authorization', `Bearer ${coachToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.length).toBe(1);
        expect(response.body[0].gameId).toBe(game.id);
    });

    test('Coach cannot view another team statistics', async () => {
        const response = await request(app)
            .get(`/api/statistics/${otherStatistics.id}`)
            .set('Authorization', `Bearer ${coachToken}`);

        expect(response.statusCode).toBe(403);
    });

    test('Coach cannot move statistics to another team game', async () => {
        const response = await request(app)
            .put(`/api/statistics/${statistics.id}`)
            .set('Authorization', `Bearer ${coachToken}`)
            .send({ gameId: otherGame.id });

        expect(response.statusCode).toBe(403);
    });

    test('Calculate player averages correctly', async () => {
        const secondGame = await Game.create({
            teamId: team.id,
            opponent: 'Fairmont Lions',
            date: '2026-11-20',
            result: 'win'
        });

        await Statistics.create({
            gameId: secondGame.id,
            playerId: player.id,
            points: 12,
            rebounds: 3,
            assists: 6
        });

        const response = await request(app)
            .get(`/api/statistics/player/${player.id}/averages`)
            .set('Authorization', `Bearer ${playerToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.gamesPlayed).toBe(2);
        expect(response.body.averagePoints).toBe(15);
        expect(response.body.averageRebounds).toBe(4);
        expect(response.body.averageAssists).toBe(5);
    });

    test('Player cannot view another player averages', async () => {
        const response = await request(app)
            .get(`/api/statistics/player/${otherPlayer.id}/averages`)
            .set('Authorization', `Bearer ${playerToken}`);

        expect(response.statusCode).toBe(403);
    });
});