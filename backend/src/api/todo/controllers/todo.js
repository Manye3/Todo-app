'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

const ownerFilter = (userId) => ({
  user: {
    id: {
      $eq: userId,
    },
  },
});

module.exports = createCoreController('api::todo.todo', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;

    if (!user) {
      return ctx.unauthorized('You must be signed in to create todos.');
    }

    const data = ctx.request.body?.data || {};
    const todo = await strapi.documents('api::todo.todo').create({
      data: {
        title: data.title,
        isCompleted: data.isCompleted ?? false,
        user: user.id,
      },
      populate: ['user'],
    });

    const sanitized = await this.sanitizeOutput(todo, ctx);
    return this.transformResponse(sanitized);
  },

  async find(ctx) {
    const user = ctx.state.user;

    if (!user) {
      return ctx.unauthorized('You must be signed in to view todos.');
    }

    const todos = await strapi.documents('api::todo.todo').findMany({
      filters: ownerFilter(user.id),
      populate: ['user'],
      sort: { createdAt: 'desc' },
    });

    const sanitized = await this.sanitizeOutput(todos, ctx);
    return this.transformResponse(sanitized);
  },

  async findOne(ctx) {
    const user = ctx.state.user;

    if (!user) {
      return ctx.unauthorized('You must be signed in to view todos.');
    }

    const { id } = ctx.params;
    const todo = await strapi.documents('api::todo.todo').findOne({
      documentId: id,
      populate: ['user'],
    });

    if (!todo || todo.user?.id !== user.id) {
      return ctx.notFound('Todo not found.');
    }

    const sanitized = await this.sanitizeOutput(todo, ctx);
    return this.transformResponse(sanitized);
  },

  async update(ctx) {
    const user = ctx.state.user;

    if (!user) {
      return ctx.unauthorized('You must be signed in to update todos.');
    }

    const { id } = ctx.params;
    const todo = await strapi.documents('api::todo.todo').findOne({
      documentId: id,
      populate: ['user'],
    });

    if (!todo || todo.user?.id !== user.id) {
      return ctx.notFound('Todo not found.');
    }

    const data = ctx.request.body?.data || {};
    const updated = await strapi.documents('api::todo.todo').update({
      documentId: id,
      data: {
        isCompleted: data.isCompleted,
      },
      populate: ['user'],
    });

    const sanitized = await this.sanitizeOutput(updated, ctx);
    return this.transformResponse(sanitized);
  },

  async delete(ctx) {
    const user = ctx.state.user;

    if (!user) {
      return ctx.unauthorized('You must be signed in to delete todos.');
    }

    const { id } = ctx.params;
    const todo = await strapi.documents('api::todo.todo').findOne({
      documentId: id,
      populate: ['user'],
    });

    if (!todo || todo.user?.id !== user.id) {
      return ctx.notFound('Todo not found.');
    }

    const deleted = await strapi.documents('api::todo.todo').delete({
      documentId: id,
    });

    const sanitized = await this.sanitizeOutput(deleted, ctx);
    return this.transformResponse(sanitized);
  },
}));
