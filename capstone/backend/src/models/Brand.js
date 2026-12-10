import mongoose from 'mongoose';
import { baseSchemaOptions } from '../utils/schemaOptions.js';

const brandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Brand name is required'],
      trim: true,
      unique: true,
    },
  },
  baseSchemaOptions,
);

export default mongoose.model('Brand', brandSchema);
