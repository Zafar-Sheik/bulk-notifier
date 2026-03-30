import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sentAt: Date;
  successCount: number;
  failureCount: number;
}

const NotificationSchema = new Schema<INotification>(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    data: { type: Schema.Types.Mixed },
    sentAt: { type: Date, default: Date.now },
    successCount: { type: Number, default: 0 },
    failureCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Notification = mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
