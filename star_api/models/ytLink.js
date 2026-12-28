'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

    class ytLink extends Model {

        static associate(models) {
        }

    }

    ytLink.init({

        id: {
            allowNull: false,
            primaryKey: true,
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
        },

        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        url: {
            type: DataTypes.STRING,
            allowNull: false,
        },

    }, {
        sequelize,
        modelName: 'ytLink',
    });

    return ytLink;
};