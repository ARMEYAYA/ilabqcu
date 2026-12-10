import mongoose from 'mongoose';
import { baseSchemaOptions } from '../utils/schemaOptions.js';

const messageItemSchema = new mongoose.Schema(
  {
    senderRole: {
      type: String,
      enum: ['professor', 'it'],
      required: true,
    },
    senderUsername: {
      type: String,
      required: true,
      trim: true,
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: [true, 'Message content is required'],
      trim: true,
      maxlength: 2000,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
  },
);

const messageThreadSchema = new mongoose.Schema(
  {
    terminal: {
      type: String,
      trim: true,
      default: 'TCP-01',
    },
    professorUsername: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    professorName: {
      type: String,
      required: true,
      trim: true,
    },
    employeeId: {
      type: String,
      trim: true,
      default: '',
    },
    department: {
      type: String,
      trim: true,
      default: '',
    },
    subject: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'claimed', 'resolved'],
      default: 'pending',
    },
    claimedBy: {
      type: String,
      trim: true,
      default: null,
    },
    claimedAt: {
      type: Date,
      default: null,
    },
    unreadForProf: {
      type: Boolean,
      default: false,
    },
    unreadForAdmin: {
      type: Boolean,
      default: true,
    },
    messages: {
      type: [messageItemSchema],
      default: [],
    },
  },
  baseSchemaOptions,
);

export default mongoose.model('MessageThread', messageThreadSchema);
