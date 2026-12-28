'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class newsEvent extends Model {
        static associate(models) {
        }
    }

    newsEvent.init({
        id: {
            primaryKey: true,
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
        },
        className: DataTypes.STRING,
        date: DataTypes.DATE,
        image: DataTypes.STRING,
        title: DataTypes.STRING,
        description: DataTypes.TEXT,
        author: DataTypes.JSON,
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
    }, {
        sequelize,
        modelName: 'newsEvent',
    });

    return newsEvent;
};