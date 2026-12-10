import mongoose from 'mongoose';
import { baseSchemaOptions } from '../utils/schemaOptions.js';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      unique: true,
    },
  },
  baseSchemaOptions,
);

export default mongoose.model('Category', categorySchema);
