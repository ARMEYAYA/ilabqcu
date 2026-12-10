import { asyncHandler, createHttpError } from '../middleware/errorMiddleware.js';

/**
 * Build standard REST + bulk-delete controller handlers for a Mongoose model.
 */
export function createCrudController({
  Model,
  resourceName,
  listFilter = {},
  sort = { createdAt: -1 },
  pickFields,
}) {
  const extractBody = (body = {}) => (pickFields ? pickFields(body) : body);

  return {
    list: asyncHandler(async (_req, res) => {
      const docs = await Model.find(listFilter).sort(sort);
      res.json(docs);
    }),

    getById: asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) {
        throw createHttpError(404, `${resourceName} not found`);
      }
      res.json(doc);
    }),

    create: asyncHandler(async (req, res) => {
      const doc = await Model.create(extractBody(req.body));
      res.status(201).json(doc);
    }),

    update: asyncHandler(async (req, res) => {
      const doc = await Model.findByIdAndUpdate(
        req.params.id,
        extractBody(req.body),
        { new: true, runValidators: true },
      );
      if (!doc) {
        throw createHttpError(404, `${resourceName} not found`);
      }
      res.json(doc);
    }),

    remove: asyncHandler(async (req, res) => {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) {
        throw createHttpError(404, `${resourceName} not found`);
      }
      res.json({ deletedId: String(doc._id) });
    }),

    bulkRemove: asyncHandler(async (req, res) => {
      const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
      if (ids.length === 0) {
        throw createHttpError(400, 'ids array is required');
      }
      const result = await Model.deleteMany({ _id: { $in: ids } });
      res.json({ deletedCount: result.deletedCount, ids });
    }),
  };
}
