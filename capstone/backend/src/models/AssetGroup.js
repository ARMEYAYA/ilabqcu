import mongoose from 'mongoose';
import { baseSchemaOptions } from '../utils/schemaOptions.js';

const assetGroupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Group code is required'],
      trim: true,
      unique: true,
    },
    classroomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
      required: [true, 'Classroom is required'],
    },
  },
  baseSchemaOptions,
);

export default mongoose.model('AssetGroup', assetGroupSchema);
