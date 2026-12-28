'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // signIn/auth.js resolve a user's role through the `roleId` foreign key
  // (see user.controller.js). Accounts created via signUp before that fix
  // only ever got `roleType` (a flat string) populated, leaving `roleId`
  // NULL — those users can no longer log in. This backfills `roleId` for
  // every existing user by matching their `roleType` to a role's name.
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      UPDATE users u
      JOIN roles r ON LOWER(r.name) = LOWER(u.roleType)
      SET u.roleId = r.id
      WHERE u.roleId IS NULL AND u.roleType IS NOT NULL
    `);
  },

  async down() {
    // Not reversible: we don't record which rows this migration touched,
    // so unsetting roleId here could wipe values that were already correct.
  },
};
