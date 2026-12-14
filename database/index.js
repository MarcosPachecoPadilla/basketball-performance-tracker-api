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
const Team = require('./models/Team')(sequelize);
const Game = require('./models/Game')(sequelize);
const Statistics = require('./models/Statistics')(sequelize);

// One team has many games
Team.hasMany(Game, {
    foreignKey: 'teamId',
    onDelete: 'CASCADE'
});

Game.belongsTo(Team, {
    foreignKey: 'teamId'
});

// One game has many statistics records
Game.hasMany(Statistics, {
    foreignKey: 'gameId',
    onDelete: 'CASCADE'
});

Statistics.belongsTo(Game, {
    foreignKey: 'gameId'
});

module.exports = {
    sequelize,
    Team,
    Game,
    Statistics
};