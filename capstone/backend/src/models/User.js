import mongoose from 'mongoose';
import { baseSchemaOptions } from '../utils/schemaOptions.js';

export const USER_ROLES = ['admin', 'it', 'professor'];

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      trim: true,
    },
    department: {
      type: String,
      trim: true,
      default: null,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      unique: true,
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      trim: true,
      unique: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'it',
    },
    joinedDate: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    lastActive: {
      type: String,
      default: 'Just now',
    },
  },
  {
    ...baseSchemaOptions,
    toJSON: {
      ...baseSchemaOptions.toJSON,
      transform: (doc, ret) => {
        baseSchemaOptions.toJSON.transform(doc, ret);
        delete ret.password;
        return ret;
      },
    },
    toObject: {
      ...baseSchemaOptions.toObject,
      transform: (doc, ret) => {
        baseSchemaOptions.toObject.transform(doc, ret);
        delete ret.password;
        return ret;
      },
    },
  },
);

export default mongoose.model('User', userSchema);
