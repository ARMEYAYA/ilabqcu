import { Router } from 'express';
import { createCrudController } from '../controllers/crudController.js';

/**
 * Create a standard Express router for a CRUD resource.
 */
export function createResourceRouter(controller) {
  const router = Router();
  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  router.delete('/', controller.bulkRemove);
  router.delete('/:id', controller.remove);
  return router;
}

export function createModelRouter(options) {
  return createResourceRouter(createCrudController(options));
}
