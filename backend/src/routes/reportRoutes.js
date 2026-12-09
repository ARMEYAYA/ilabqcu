import Report from '../models/Report.js';
import { createModelRouter } from './createResourceRouter.js';

export default createModelRouter({
  Model: Report,
  resourceName: 'Report',
  pickFields: (body) => ({
    assetId: body.assetId,
    reporter: body.reporter,
    description: body.description,
    status: body.status || 'pending',
  }),
});
