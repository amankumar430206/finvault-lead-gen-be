import mongoose from "mongoose";
import Jwt from "jsonwebtoken";
import { genSalt, compareSync, hash } from "bcrypt-nodejs";
import mongooseDeepPopulate from "mongoose-deep-populate";

import { MODELS } from "./modelsNames.js";
import { ONBOARDING_STAGES_ENUM, ONBOARDING_STAGES } from "../enums/onboarding.js";
import { ROLES } from "../enums/roles.js";

const deepPopulate = mongooseDeepPopulate(mongoose);
const Schema = mongoose.Schema;

const ClientSchema = new Schema(
  {
    name: { type: String, trim: true, required: true },
    location: {
      address: { type: String, trim: true, required: true },
      state: { type: String, trim: true, required: true },
      postalCode: { type: String, trim: true, required: true },
      city: { type: String, trim: true },
    },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, required: true },
    administrator: {
      name: { type: String, trim: true, required: true },
      contact: { type: String, trim: true, required: true },
      email: { type: String, trim: true },
    },
    website: { type: String, trim: true },
    schoolType: { type: String, trim: true },
    affiliation: { type: String, trim: true },
    establishmentYear: { type: Number },
    logo: { type: String }, // Store URL or file path for the logo on s3
    about: { type: String, trim: true },
    documents: { type: [String] }, // Store URLs or file paths for registration documents
    termsAndConditions: { type: Boolean, default: false },
    password: { type: String },
    clientCode: { type: String, trim: true, required: true }, // randomly generated and sent as email on provided email
    verified: { type: Boolean, default: false }, // for email verification or callusadmin confirmation
    active: { type: Boolean, default: false }, // enable / disable activity status
    status: {
      type: String,
      trim: true,
      enum: ONBOARDING_STAGES_ENUM,
      default: ONBOARDING_STAGES.PENDING,
    },
    role: {
      type: String,
      default: ROLES.CLIENT,
    },
  },
  { timestamps: true },
);

// hash and save password
ClientSchema.pre("save", async function (next) {
  let client = this;
  if (this.isModified("password") || this.isNew) {
    genSalt(12, function (error, salt) {
      if (error) return next(error);
      hash(client.password, salt, null, function (error, hash) {
        if (error) return next(error);
        client.password = hash;
        next();
      });
    });
  }
});

// client verification token
ClientSchema.methods.generateVerificationLink = function (client) {
  const token = Jwt.sign(
    {
      _id: client._id,
      clientCode: client.clientCode,
    },
    process.env.AUTH_SECRET_KEY,
    {
      expiresIn: "1d",
    },
  );

  return process.env.CLIENT_VERIFICATION_URL + "?token=" + token;
};

ClientSchema.methods.verifyPassword = function (password) {
  let client = this;
  return compareSync(password, client.password);
};

ClientSchema.methods.verifyClientCode = function (clientCode) {
  let client = this;
  return compareSync(clientCode, client.clientCode);
};

ClientSchema.methods.verifyOTP = function (OTP) {
  return this.otp === OTP;
};

ClientSchema.methods.generateToken = function () {
  const client = this;
  const token = Jwt.sign(
    {
      _id: client._id,
      email: client.email,
      clientCode: client.clientCode,
    },
    process.env.AUTH_SECRET_KEY,
    {
      expiresIn: "2h",
    },
  );
  return token;
};

ClientSchema.plugin(deepPopulate);

export const Clients = new mongoose.model(MODELS.CLIENTS, ClientSchema);
