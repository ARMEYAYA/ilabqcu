import { Router } from 'express';
import {
  bulkDeleteAssets,
  createAsset,
  deleteAsset,
  getAssetById,
  listAssets,
  updateAsset,
} from '../controllers/assetController.js';

const router = Router();

router.get('/', listAssets);
router.get('/:id', getAssetById);
router.post('/', createAsset);
router.put('/:id', updateAsset);
router.delete('/', bulkDeleteAssets);
router.delete('/:id', deleteAsset);

export default router;
