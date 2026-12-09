import Classroom from '../models/Classroom.js';
import { createModelRouter } from './createResourceRouter.js';

export default createModelRouter({
  Model: Classroom,
  resourceName: 'Classroom',
  listFilter: { deletedAt: null },
  pickFields: (body) => ({
    buildingId: body.buildingId,
    roomNumber: body.roomNumber,
    code: body.code,
    floor: Number(body.floor),
    ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
  }),
});
