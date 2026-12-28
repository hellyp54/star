'use strict';

const { db } = require('../models');
const { hashPassword } = require('../utils/utils');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    let adminRole = await db.role.findOne({ where: { name: "admin" }, raw: true, nest: true })
    if (!adminRole) adminRole = await db.role.create({ id: 'fa6362c3-4680-4d5d-9211-64a51f069eef', name: 'admin', createdAt: new Date(), updatedAt: new Date(), })
    let userRole = await db.role.findOne({ where: { name: "user" }, raw: true, nest: true })
    if (!userRole) userRole = await db.role.create({ id: '6f922a72-6cc5-4b09-9b65-a2715cb87736', name: 'user', createdAt: new Date(), updatedAt: new Date(), })

    const hashPwd = await hashPassword({ password: "123456" })
    await queryInterface.bulkInsert('users', [
      {
        id: '8c05f629-fdac-40c9-b1c9-a0cb56b83cb8',
        firstName: "admin",
        lastName: "admin",
        email: "admin",
        mobile: "9999999999",
        password: hashPwd,
        roleId: adminRole.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '8c05f629-fdac-40c9-b1c9-a0cb56b83ab6',
        firstName: "john",
        lastName: "doe",
        email: "demouser@gmail.com",
        mobile: "9898989898",
        password: hashPwd,
        roleId: userRole.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ], {});

  },

  async down(queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
  }
};
