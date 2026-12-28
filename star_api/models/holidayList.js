'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class holidayList extends Model {
        static associate(models) {
        }
    }

    holidayList.init({
        id: {
            allowNull: false,
            primaryKey: true,
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
        },

        holidayName: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        holidayDate: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },

        holidayType: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        image: {
            type: DataTypes.JSON,
            allowNull: false,
        },

        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

    }, {
        sequelize,
        modelName: 'holidayList',
    });

    return holidayList;
};