'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class publicAPI extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
    }
  }
  publicAPI.init({
    id: {
      primaryKey: true,
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
    },
    base_url: DataTypes.STRING,
    app_version: DataTypes.STRING,
    in_review_version: DataTypes.STRING,
    share_app_url: DataTypes.STRING,
    privacy_policy_url: DataTypes.STRING,
    rating_url: DataTypes.STRING,
    update_url: DataTypes.STRING,
    update_title: DataTypes.STRING,
    update_description: DataTypes.STRING,
    force_update: DataTypes.STRING,
    skip_update: DataTypes.STRING,
    maintenance_mode: DataTypes.STRING,
    maintenance_title: DataTypes.STRING,
    maintenance_description: DataTypes.STRING,
    maintenance_url: DataTypes.STRING,
  
  }, {
    sequelize,
    modelName: 'publicAPI',
  });
  return publicAPI;
};