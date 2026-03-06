import mongoose from "mongoose";
import mongooseDeepPopulate from "mongoose-deep-populate";
import { MODELS } from "../modelsNames.js";
import { STATUS, STATUS_ENUMS } from "../../enums/status-enum.js";

const deepPopulate = mongooseDeepPopulate(mongoose);
const Schema = mongoose.Schema;

const PaymentRequestSchema = new Schema(
  {
    requestId: { type: String },
    referenceNo: { type: String },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
    },
    status: {
      type: String,
      trim: true,
      enum: STATUS_ENUMS,
      default: STATUS.PENDING,
    },
    remark: { type: String },
    ccAccount: { type: String },
    ccObject: { type: Object },
    ccPayload: { type: Object },
    ccSuccessObject: { type: Object },

    // attachments
    invoices: { type: Object },
    documents: { type: Object },
  },
  { timestamps: true }
);

PaymentRequestSchema.plugin(deepPopulate);

export const PaymentRequests = new mongoose.model(
  MODELS.PAYMENT_REQUESTS,
  PaymentRequestSchema
);
