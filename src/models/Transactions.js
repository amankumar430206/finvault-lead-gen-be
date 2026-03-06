import mongoose from "mongoose";
import mongooseDeepPopulate from "mongoose-deep-populate";
import { MODELS } from "./modelsNames.js";
import { STATUS, STATUS_ENUMS } from "../enums/status-enum.js";
import { TRANSFER_TYPE, TRANSFER_TYPE_ENUMS } from "../enums/transfer-type-enum.js";

const deepPopulate = mongooseDeepPopulate(mongoose);
const Schema = mongoose.Schema;

const TransactionSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
    },
    // if carried by agent / admin
    onBehalfOf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
    },
    transactionBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
    },
    transactionId: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: {
      type: String,
      trim: true,
    },
    description: { type: String },
    purposeCode: { type: String },
    vendor: { type: String },
    status: {
      type: String,
      trim: true,
      enum: STATUS_ENUMS,
      default: STATUS.PENDING,
    },
    referenceId: {
      type: String, // External reference ID for cross-system reconciliation
    },
    feeConfig: {
      // fx, bank fee, platform fee, FCCT etc. details
      type: Object,
    },
    metadata: {
      type: Map,
      of: String, // Additional information or custom attributes
    },
    cancelled: { type: Boolean, default: false },
  },
  { timestamps: true },
);

TransactionSchema.plugin(deepPopulate);

export const Transactions = new mongoose.model(MODELS.TRANSACTIONS, TransactionSchema);
