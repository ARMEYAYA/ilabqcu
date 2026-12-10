import Brand from '../models/Brand.js';
import { createModelRouter } from './createResourceRouter.js';

export default createModelRouter({
  Model: Brand,
  resourceName: 'Brand',
  pickFields: (body) => ({ name: body.name }),
});
