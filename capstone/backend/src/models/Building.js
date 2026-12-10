import mongoose from 'mongoose';
import { baseSchemaOptions } from '../utils/schemaOptions.js';

const buildingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Building name is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Building code is required'],
      trim: true,
      unique: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  baseSchemaOptions,
);

export default mongoose.model('Building', buildingSchema);
