'use strict';

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    const authenticatedRole = await strapi.db.query('plugin::users-permissions.role').findOne({
      where: { type: 'authenticated' },
      populate: ['permissions'],
    });

    if (!authenticatedRole) {
      return;
    }

    const todoActions = [
      'api::todo.todo.find',
      'api::todo.todo.findOne',
      'api::todo.todo.create',
      'api::todo.todo.update',
      'api::todo.todo.delete',
    ];

    const enabledActions = new Set(
      (authenticatedRole.permissions || []).map((permission) => permission.action)
    );

    await Promise.all(
      todoActions
        .filter((action) => !enabledActions.has(action))
        .map((action) =>
          strapi.db.query('plugin::users-permissions.permission').create({
            data: {
              action,
              role: authenticatedRole.id,
            },
          })
        )
    );
  },
};
