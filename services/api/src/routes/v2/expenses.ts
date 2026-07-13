import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { CreateExpenseSchema, ExpenseCategorySchema, ErrorSchema, NotFoundErrorSchema, ConflictErrorSchema } from '@app/validation';
import { verifyAuth } from '../../plugins/auth';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preHandler', verifyAuth);

  const { expenseRepo } = fastify.registry;

  // Get Categories
  fastify.get('/categories', async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const categories = await expenseRepo.getCategories(bId);
      return categories;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch categories' });
    }
  });

  // Create Category
  fastify.post('/categories', {
    schema: { tags: ['Expenses'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: ExpenseCategorySchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const category = await expenseRepo.createCategory(bId, request.body);
      return reply.code(201).send(category);
    } catch (err: any) {
      fastify.log.error(err);
      if (err.message === 'Category already exists') {
        return reply.status(409).send({ error: err.message });
      }
      return reply.status(500).send({ error: 'Failed to create category' });
    }
  });

  // Create Expense
  fastify.post('/', {
    schema: { tags: ['Expenses'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, body: CreateExpenseSchema }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const userId = request.user!.userId;
    try {
      const expense = await expenseRepo.createExpense(bId, userId, request.body);
      return reply.code(201).send(expense);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to create expense' });
    }
  });

  // Get Expenses
  fastify.get('/', {
    schema: { tags: ['Expenses'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema },
      querystring: z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        categoryId: z.coerce.number().optional(),
        limit: z.coerce.number().optional().default(50),
        offset: z.coerce.number().optional().default(0)
      })
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const expenses = await expenseRepo.getExpenses(bId, request.query);
      return expenses;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch expenses' });
    }
  });

  // Get Summary
  fastify.get('/summary', {
    schema: { tags: ['Expenses'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema },
      querystring: z.object({
        period: z.string().optional().default('30d')
      })
    }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    const { period } = request.query as any;
    try {
      const summary = await expenseRepo.getExpenseSummary(bId, period);
      return summary;
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch expense summary' });
    }
  });

  // Delete Expense
  fastify.delete('/:id', {
    schema: { tags: ['Expenses'], response: { 400: ErrorSchema, 401: ErrorSchema, 404: NotFoundErrorSchema, 409: ConflictErrorSchema, 500: ErrorSchema }, params: z.object({ id: z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user!.businessId;
    try {
      const deleted = await expenseRepo.deleteExpense(request.params.id, bId);
      if (!deleted) return reply.status(404).send({ error: 'Expense not found' });
      return { message: 'Deleted' };
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to delete expense' });
    }
  });
}
