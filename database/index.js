const { Sequelize } = require('sequelize');
require('dotenv').config();

// Database configuration
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.NODE_ENV === 'test'
        ? ':memory:'
        : process.env.DB_NAME || 'basketball.db',
    logging: false
});

// Initialize models
const User = require('./models/User')(sequelize);
const Team = require('./models/Team')(sequelize);
const Game = require('./models/Game')(sequelize);
const Statistics = require('./models/Statistics')(sequelize);

// One coach has many teams
User.hasMany(Team, {
    foreignKey: 'coachId',
    onDelete: 'RESTRICT'
});

Team.belongsTo(User, {
    foreignKey: 'coachId',
    onDelete: 'RESTRICT'
});

// One team has many games
Team.hasMany(Game, {
    foreignKey: 'teamId',
    onDelete: 'CASCADE'
});

Game.belongsTo(Team, {
    foreignKey: 'teamId',
    onDelete: 'CASCADE'
});

// One game has many statistics records
Game.hasMany(Statistics, {
    foreignKey: 'gameId',
    onDelete: 'CASCADE'
});

Statistics.belongsTo(Game, {
    foreignKey: 'gameId',
    onDelete: 'CASCADE'
});

// One player has many statistics records
User.hasMany(Statistics, {
    foreignKey: 'playerId',
    onDelete: 'RESTRICT'
});

Statistics.belongsTo(User, {
    foreignKey: 'playerId',
    onDelete: 'RESTRICT'
});

module.exports = {
    sequelize,
    User,
    Team,
    Game,
    Statistics
};