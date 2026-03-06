import mongoose from "mongoose";
import mongooseDeepPopulate from "mongoose-deep-populate";
import { MODELS } from "../modelsNames.js";
import { STATUS, STATUS_ENUMS } from "../../enums/status-enum.js";

const deepPopulate = mongooseDeepPopulate(mongoose);
const Schema = mongoose.Schema;

// users : teacher / parent
const CardRequestSchema = new Schema(
  {
    requestId: { type: String, required: true },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
      required: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
    },
    status: {
      type: String,
      trim: true,
      enum: STATUS_ENUMS,
      default: STATUS.PENDING,
    },
    details: { type: Object },
  },
  { timestamps: true }
);

CardRequestSchema.plugin(deepPopulate);

export const CardRequests = new mongoose.model(
  MODELS.CARD_REQUESTS,
  CardRequestSchema
);
