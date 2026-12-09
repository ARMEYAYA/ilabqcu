import Category from '../models/Category.js';
import { createModelRouter } from './createResourceRouter.js';

export default createModelRouter({
  Model: Category,
  resourceName: 'Category',
  pickFields: (body) => ({ name: body.name }),
});
