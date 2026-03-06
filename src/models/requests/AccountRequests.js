import mongoose from "mongoose";
import mongooseDeepPopulate from "mongoose-deep-populate";
import { MODELS } from "../modelsNames.js";
import { STATUS, STATUS_ENUMS } from "../../enums/status-enum.js";

const deepPopulate = mongooseDeepPopulate(mongoose);
const Schema = mongoose.Schema;

// users : teacher / parent
const AccountRequestSchema = new Schema(
  {
    requestId: { type: String, required: true },
    country: { type: String, required: true },
    referenceNo: { type: String, required: true },
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.ACCOUNT,
      required: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
      required: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
    },
    documentTxt: { type: String },
    documentPdf: { type: String },
    receipt: { type: String },
    status: {
      type: String,
      trim: true,
      enum: STATUS_ENUMS,
      default: STATUS.PENDING,
    },
  },
  { timestamps: true }
);

AccountRequestSchema.plugin(deepPopulate);

export const AccountRequests = new mongoose.model(
  MODELS.ACCOUNT_REQUESTS,
  AccountRequestSchema
);
