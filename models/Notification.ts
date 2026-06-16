import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type: "submission" | "feedback" | "approval" | "rejection" | "message" | "deadline";
  message: string;
  relatedId?: mongoose.Types.ObjectId;
  read: boolean;
  createdAt: Date;
}

const NotificationSchema: Schema<INotification> = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  type: { 
    type: String, 
    enum: ["submission", "feedback", "approval", "rejection", "message", "deadline"], 
    required: true 
  },
  message: { type: String, required: true },
  relatedId: { type: Schema.Types.ObjectId, required: false },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export const Notification: Model<INotification> = mongoose.models.Notification || mongoose.model<INotification>("Notification", NotificationSchema);
