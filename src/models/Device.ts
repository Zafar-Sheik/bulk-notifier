import mongoose, { Schema, Document } from 'mongoose';

export interface IDevice extends Document {
  fcmToken: string;
  platform: 'web' | 'android' | 'ios';
  createdAt: Date;
  updatedAt: Date;
}

const DeviceSchema = new Schema<IDevice>(
  {
    fcmToken: { type: String, required: true, unique: true },
    platform: { type: String, enum: ['web', 'android', 'ios'], default: 'web' },
  },
  { timestamps: true }
);

export const Device = mongoose.models.Device || mongoose.model<IDevice>('Device', DeviceSchema);
