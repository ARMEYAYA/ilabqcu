import mongoose from 'mongoose';

const registrationTokenSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true,
    },
    role: {
      type: String,
      enum: ['it', 'professor'],
      required: true,
    },
    expiresAt: {
      type: Number,
      required: true,
    },
    used: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.model('RegistrationToken', registrationTokenSchema);
