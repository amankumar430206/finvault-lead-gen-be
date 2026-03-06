import mongoose from "mongoose";
import { MODELS } from "./modelsNames.js";

const Schema = mongoose.Schema;

const SessionSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: MODELS.USERS,
    },
    token: { type: String, required: true },
    ipAddress: String,
    userAgent: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

SessionSchema.plugin(deepPopulate);

export const PrefundRequests = new mongoose.model(
  MODELS.SESSION,
  SessionSchema
);
