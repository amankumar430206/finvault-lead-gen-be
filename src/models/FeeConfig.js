import mongoose from "mongoose";
import mongooseDeepPopulate from "mongoose-deep-populate";
import { MODELS } from "./modelsNames.js";

export const FEE_CCONFIG = {
  IN: "incoming",
  OUT: "outgoing",
  CON: "conversion",
};
export const FEE_CONFIG_ENUM = Object.values(FEE_CCONFIG);

const deepPopulate = mongooseDeepPopulate(mongoose);
const Schema = mongoose.Schema;

const FeeConfigSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId, // or String if you're using merchant codes
      ref: MODELS.USERS,
      required: true,
    },
    currency: {
      type: String,
      required: true,
    },
    direction: {
      type: String,
      enum: FEE_CONFIG_ENUM,
      required: true,
    },
    useDefault: {
      type: Boolean,
      default: false,
    },
    copiedFrom: {
      merchantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODELS.USERS,
      },
      currency: {
        type: String,
      },
    },
    rankingBrackets: [
      {
        from: Number,
        to: Number,
        fixedFee: Number,
        percentageFee: Number,
        minFee: Number,
        maxFee: Number,
      },
    ],
    monthlyRules: {
      useDefaultQuantity: { type: Boolean, default: true },
      useDefaultVolume: { type: Boolean, default: true },
      quantityThresholds: [
        {
          from: Number,
          to: Number,
          fee: Number,
        },
      ],
      volumeThresholds: [
        {
          from: Number,
          to: Number,
          fee: Number,
        },
      ],
    },
  },
  { timestamps: true }
);

FeeConfigSchema.plugin(deepPopulate);

export const FeeConfig = new mongoose.model(MODELS.FEES, FeeConfigSchema);
