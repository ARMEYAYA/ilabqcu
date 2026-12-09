import Building from '../models/Building.js';
import { createModelRouter } from './createResourceRouter.js';

export default createModelRouter({
  Model: Building,
  resourceName: 'Building',
  listFilter: { deletedAt: null },
  pickFields: (body) => ({
    name: body.name,
    code: body.code,
    ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
  }),
});
