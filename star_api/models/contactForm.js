'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class contactForm extends Model {
        static associate(models) {
        }
    }

    contactForm.init({
        id: {
            primaryKey: true,
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
        },
        name: DataTypes.STRING,
        address: DataTypes.TEXT,
        email: DataTypes.STRING,
        mobile: DataTypes.STRING,
        message: DataTypes.TEXT,
    }, {
        sequelize,
        modelName: 'contactForm',
    });

    return contactForm;
};