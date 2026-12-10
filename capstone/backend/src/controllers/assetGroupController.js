import Asset from '../models/Asset.js';
import AssetGroup from '../models/AssetGroup.js';
import Classroom from '../models/Classroom.js';
import { getNextSequence } from '../models/Counter.js';
import { asyncHandler, createHttpError } from '../middleware/errorMiddleware.js';

const COMPONENT_LABELS = [
  ['monitor', 'Monitor'],
  ['system_unit', 'System Unit'],
  ['keyboard', 'Keyboard'],
  ['mouse', 'Mouse'],
  ['ups', 'UPS'],
];

export const listAssetGroups = asyncHandler(async (_req, res) => {
  const groups = await AssetGroup.find().sort({ createdAt: -1 });
  res.json(groups);
});

export const createAssetGroup = asyncHandler(async (req, res) => {
  const { name, classroomId, components = {} } = req.body;

  if (!name || !classroomId) {
    throw createHttpError(400, 'Group name and classroom are required');
  }

  const classroom = await Classroom.findById(classroomId);
  if (!classroom) {
    throw createHttpError(404, 'Classroom not found');
  }

  const groupSeq = await getNextSequence('assetGroup');
  const group = await AssetGroup.create({
    name,
    code: `GRP-${String(groupSeq).padStart(3, '0')}`,
    classroomId: classroom._id,
  });

  const assetsToCreate = [];
  for (const [key, label] of COMPONENT_LABELS) {
    const comp = components[key] || {};
    if (!comp.categoryId || !comp.brandId) {
      await AssetGroup.findByIdAndDelete(group._id);
      throw createHttpError(400, `Category and brand are required for ${label}`);
    }
    const assetSeq = await getNextSequence('asset');
    assetsToCreate.push({
      assetCode: `AST-${String(assetSeq).padStart(4, '0')}`,
      categoryId: comp.categoryId,
      brandId: comp.brandId,
      name: label,
      assetGroupId: group._id,
      serialNumber: comp.serialNumber || `SN-GRP-${assetSeq}`,
      terminalNumber: comp.terminalNumber || null,
      classroomId: classroom._id,
      buildingId: classroom.buildingId,
      status: 'available',
      expiryDate: comp.expiryDate || null,
    });
  }

  const createdAssets = await Asset.insertMany(assetsToCreate);
  res.status(201).json({ group, assets: createdAssets });
});
