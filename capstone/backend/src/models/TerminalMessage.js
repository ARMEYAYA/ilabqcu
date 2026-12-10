import mongoose from 'mongoose';
import { baseSchemaOptions } from '../utils/schemaOptions.js';

const terminalMessageSchema = new mongoose.Schema(
  {
    fromTerminal: {
      type: String,
      required: true,
      trim: true,
    },
    toTerminal: {
      type: String,
      required: true,
      trim: true,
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
    subject: {
      type: String,
      trim: true,
      default: '',
    },
    content: {
      type: String,
      required: [true, 'Message content is required'],
      trim: true,
      maxlength: 2000,
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  baseSchemaOptions,
);

export default mongoose.model('TerminalMessage', terminalMessageSchema);
