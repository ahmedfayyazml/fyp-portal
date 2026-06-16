import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISubmission extends Document {
  taskId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  fileUrl: string;
  fileType: "pdf" | "video" | "image" | "doc";
  publicId: string;
  comment?: string;
  submittedAt: Date;
}

const SubmissionSchema: Schema<ISubmission> = new Schema({
  taskId: { type: Schema.Types.ObjectId, ref: "Task", required: true },
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  fileUrl: { type: String, required: true },
  fileType: { type: String, enum: ["pdf", "video", "image", "doc"], required: true },
  publicId: { type: String, required: true },
  comment: { type: String, required: false },
  submittedAt: { type: Date, default: Date.now },
});

export const Submission: Model<ISubmission> = mongoose.models.Submission || mongoose.model<ISubmission>("Submission", SubmissionSchema);
