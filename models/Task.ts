import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITask extends Document {
  title: string;
  description: string;
  assignedTo: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  stage: "proposal" | "literature" | "methodology" | "draft" | "revision" | "final";
  deadline: Date;
  priority: "low" | "medium" | "high";
  status: "pending" | "in_progress" | "submitted" | "approved" | "rejected";
  supervisorFeedback?: string;
  createdAt: Date;
}

const TaskSchema: Schema<ITask> = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  assignedTo: { type: Schema.Types.ObjectId, ref: "User", required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  stage: { 
    type: String, 
    enum: ["proposal", "literature", "methodology", "draft", "revision", "final"], 
    required: true 
  },
  deadline: { type: Date, required: true },
  priority: { type: String, enum: ["low", "medium", "high"], required: true },
  status: { 
    type: String, 
    enum: ["pending", "in_progress", "submitted", "approved", "rejected"], 
    default: "pending" 
  },
  supervisorFeedback: { type: String, required: false },
  createdAt: { type: Date, default: Date.now },
});

export const Task: Model<ITask> = mongoose.models.Task || mongoose.model<ITask>("Task", TaskSchema);
