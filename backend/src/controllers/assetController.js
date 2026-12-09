import Asset from '../models/Asset.js';
import Report from '../models/Report.js';
import { getNextSequence } from '../models/Counter.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';
import { createCrudController } from './crudController.js';

function pickAssetFields(body) {
  const payload = {
    categoryId: body.categoryId,
    brandId: body.brandId,
    name: body.name,
    serialNumber: body.serialNumber,
    terminalNumber: body.terminalNumber || null,
    classroomId: body.classroomId,
    buildingId: body.buildingId,
    status: body.status || 'available',
    expiryDate: body.expiryDate || null,
  };
  if (body.assetGroupId !== undefined) {
    payload.assetGroupId = body.assetGroupId || null;
  }
  return payload;
}

const baseCrud = createCrudController({
  Model: Asset,
  resourceName: 'Asset',
  pickFields: pickAssetFields,
});

export const listAssets = baseCrud.list;
export const getAssetById = baseCrud.getById;
export const updateAsset = baseCrud.update;
export const deleteAsset = baseCrud.remove;
export const bulkDeleteAssets = baseCrud.bulkRemove;

export const createAsset = asyncHandler(async (req, res) => {
  const seq = await getNextSequence('asset');
  const assetCode = req.body.assetCode || `AST-${String(seq).padStart(4, '0')}`;

  const asset = await Asset.create({
    ...pickAssetFields(req.body),
    assetCode,
  });

  if (asset.status === 'maintenance') {
    await Report.create({
      assetId: asset._id,
      reporter: 'Admin',
      description: `Asset ${asset.assetCode} (${asset.name}) requires maintenance.`,
      status: 'pending',
    });
  }

  res.status(201).json(asset);
});
