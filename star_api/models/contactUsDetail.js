'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class contactUsDetail extends Model {
        static associate(models) {
        }
    }

    contactUsDetail.init({
        id: {
            primaryKey: true,
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
        },
        mainTitle: DataTypes.STRING,
        branch: DataTypes.STRING,
        name: DataTypes.STRING,
        address: DataTypes.TEXT,
        email: DataTypes.JSON,
        mobile: DataTypes.JSON,
        website: DataTypes.STRING,
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
    }, {
        sequelize,
        modelName: 'contactUsDetail',
    });

    return contactUsDetail;
};