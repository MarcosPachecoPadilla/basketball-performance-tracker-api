const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Game = sequelize.define('Game', {
        teamId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        opponent: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: true
            }
        },
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            validate: {
                isDate: true
            }
        },
        result: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                isIn: [['win', 'loss']]
            }
        }
    });

    return Game;
};