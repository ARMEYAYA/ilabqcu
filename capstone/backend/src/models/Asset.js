import mongoose from 'mongoose';
import { baseSchemaOptions } from '../utils/schemaOptions.js';

export const ASSET_STATUSES = ['available', 'in_use', 'maintenance', 'for_disposal'];

const assetSchema = new mongoose.Schema(
  {
    assetCode: {
      type: String,
      required: [true, 'Asset code is required'],
      trim: true,
      unique: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    brandId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
      required: [true, 'Brand is required'],
    },
    name: {
      type: String,
      required: [true, 'Asset name is required'],
      trim: true,
    },
    assetGroupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AssetGroup',
      default: null,
    },
    serialNumber: {
      type: String,
      required: [true, 'Serial number is required'],
      trim: true,
    },
    terminalNumber: {
      type: String,
      trim: true,
      default: null,
    },
    classroomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
      required: [true, 'Classroom is required'],
    },
    buildingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Building',
      required: [true, 'Building is required'],
    },
    status: {
      type: String,
      enum: ASSET_STATUSES,
      default: 'available',
    },
    expiryDate: {
      type: Date,
      default: null,
    },
  },
  baseSchemaOptions,
);

export default mongoose.model('Asset', assetSchema);
