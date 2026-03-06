import mongoose from "mongoose";
import { MODELS } from "./modelsNames.js";
const Schema = mongoose.Schema;

export const BusinessDetailSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USERS,
    },
    identificationType: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    identificationNo: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    businessName: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    businessNameAbr: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    taxCode: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    businessTradeName: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    businessType: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    businessNumber: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    businessContact: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    businessPANGST: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    website: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    about: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    // Business address
    country: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    city: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    state: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    zipcode: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    address1: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    street: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    ward: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    district: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    purpose: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    services: [
      {
        type: String,
        trim: true,
        maxlength: 100,
      },
    ],
    regions: [
      {
        type: String,
        trim: true,
        maxlength: 100,
      },
    ],

    citizenship: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    federalNumber: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    passportNumber: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    signature: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    passport: Object,

    accChooseStatus: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    bank: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    agreement1: {
      type: Boolean,
      default: false,
    },
    agreement2: {
      type: Boolean,
      default: false,
    },

    revenue: Object,
    transaction: Object,

    rejectedDocs: [
      {
        type: String,
        trim: true,
        maxlength: 100,
      },
    ],
    remarks: { type: String },
    aml: Object,

    // Documents
    documents: {
      incCertificateFront: { type: String },
      incCertificateBack: { type: String },
      backId: { type: String },

      legalowners: { type: String },
      authCertificate: { type: String },
      ownershipStructure: { type: String },
      articleAssociation: { type: String },
      ammendment: { type: String },
      directorRegister: { type: String },
      sharehodlerRegister: { type: String },
      prodductsAndServices: { type: String },

      otherIdDocs: { type: [String] },
      cifDocs: { type: [String] },

      accOpenForm: { type: String },
      accFoundersForm: { type: String },
      accShareholderForm: { type: String },
      accIndividualForm: { type: String },
      accDataAgreement: { type: String },

      kycDocument: { type: String },
      incCertificate: { type: String },
      businessLogo: { type: String },
    },
  },
  { timestamps: true },
);

export const BusinessDetails = new mongoose.model(MODELS.BUSINESS_DETAILS, BusinessDetailSchema);
