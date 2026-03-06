import { compareSync, genSalt, hash } from "bcrypt-nodejs";
import Jwt from "jsonwebtoken";
import mongoose from "mongoose";
import mongooseDeepPopulate from "mongoose-deep-populate";
import { ACCOUNT_TYPES } from "../enums/account-enums.js";
import { KYC_STAGES_ENUM, KYC_STATUS, ONBOARDING_STAGES, ONBOARDING_STAGES_ENUM } from "../enums/onboarding.js";
import { ROLES, USERS_ENUMS } from "../enums/roles.js";
import { BusinessDetailSchema } from "./BusinessDetailSchema.js";
import { MODELS } from "./modelsNames.js";

const deepPopulate = mongooseDeepPopulate(mongoose);
const Schema = mongoose.Schema;

const UserSchema = new Schema(
  {
    userId: { type: String, required: true },
    active: { type: Boolean, default: false }, // enable / disable activity status
    status: {
      type: String,
      trim: true,
      enum: ONBOARDING_STAGES_ENUM,
      default: ONBOARDING_STAGES.PENDING,
    },
    kycStatus: {
      type: String,
      trim: true,
      enum: KYC_STAGES_ENUM,
      default: KYC_STATUS.PENDING,
    },
    firstName: {
      type: String,
      trim: true,
      maxlength: 100,
      match: [/^[a-zA-Z\s.'-]+$/, "Name contains invalid characters"],
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: 100,
      match: [/^[a-zA-Z\s.'-]+$/, "Name contains invalid characters"],
    },
    contact: { type: String, trim: true, maxlength: 20 },
    email: {
      type: String,
      trim: true,
      unique: true,
      lowercase: true,
      maxlength: 254,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: USERS_ENUMS,
      default: ROLES.STUDENT,
      required: [true, "Please provide a valid role"],
    },
    verificationCode: { type: String },
    passport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.KYC_PASSPORT,
    },
    pan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.KYC_PAN,
    },
  },
  { timestamps: true },
);

UserSchema.pre("save", async function (next) {
  let user = this;
  if (this.isModified("password") || this.isNew) {
    genSalt(12, function (error, salt) {
      if (error) return next(error);
      hash(user.password, salt, null, function (error, hash) {
        if (error) return next(error);
        user.password = hash;
        next();
      });
    });
  }
});

UserSchema.pre("findOneAndUpdate", async function (next) {
  let user = this.getUpdate();

  if (!user.password) {
    return next();
  }

  genSalt(12, function (error, salt) {
    if (error) return next(error);
    hash(user.password, salt, null, function (error, hash) {
      if (error) return next(error);
      user.password = hash;
      next();
    });
  });
});

UserSchema.methods.verifyPassword = function (password) {
  let user = this;
  return compareSync(password, user.password);
};

UserSchema.methods.verifyOTP = function (OTP) {
  return this.otp === OTP;
};

UserSchema.methods.generateToken = function (ipAddress) {
  const user = this;
  const token = Jwt.sign(
    {
      _id: user._id,
      role: user.role,
      ip: ipAddress,
    },
    process.env.AUTH_SECRET_KEY,
    {
      expiresIn: "1d",
    },
  );
  return token;
};

UserSchema.plugin(deepPopulate);

export const PassportSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
      required: true,
    },
    passportNumber: { type: String, required: true },
    fileNumber: { type: String },
    dob: { type: String },
    verified: { type: Boolean, default: false },
    details: { type: Object },
  },
  { timestamps: true },
);

export const PanSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
      required: true,
    },
    panNumber: { type: String, required: true },
    verified: { type: Boolean, default: false },
    details: { type: Object },
  },
  { timestamps: true },
);

export const UserPassport = new mongoose.model(MODELS.KYC_PASSPORT, PassportSchema);
export const UserPan = new mongoose.model(MODELS.KYC_PAN, PanSchema);

export const Users = new mongoose.model(MODELS.USERS, UserSchema);
export const BusinessDetails = new mongoose.model(MODELS.BUSINESS_DETAILS, BusinessDetailSchema);
