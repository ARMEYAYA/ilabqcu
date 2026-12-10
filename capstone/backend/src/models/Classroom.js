import mongoose from 'mongoose';
import { baseSchemaOptions } from '../utils/schemaOptions.js';

const classroomSchema = new mongoose.Schema(
  {
    buildingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Building',
      required: [true, 'Building is required'],
    },
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Classroom code is required'],
      trim: true,
    },
    floor: {
      type: Number,
      required: [true, 'Floor is required'],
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

export default mongoose.model('Classroom', classroomSchema);
