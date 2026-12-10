import mongoose from 'mongoose';
import { baseSchemaOptions } from '../utils/schemaOptions.js';

export const REPORT_STATUSES = ['pending', 'in_progress', 'resolved'];

const reportSchema = new mongoose.Schema(
  {
    assetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
      required: [true, 'Asset is required'],
    },
    reporter: {
      type: String,
      required: [true, 'Reporter is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: 'pending',
    },
  },
  baseSchemaOptions,
);

export default mongoose.model('Report', reportSchema);
