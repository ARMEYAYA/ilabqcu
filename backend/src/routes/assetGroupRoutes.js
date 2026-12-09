import { Router } from 'express';
import { createAssetGroup, listAssetGroups } from '../controllers/assetGroupController.js';

const router = Router();

router.get('/', listAssetGroups);
router.post('/', createAssetGroup);

export default router;
