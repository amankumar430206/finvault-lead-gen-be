import Joi from "joi";
import { GENDER_ENUM } from "../../enums/common-enum.js";
import { CLASS_ENUM, SECTION_ENUM } from "../../enums/client-enums.js";
import { ACCOUNT_TYPES } from "../../enums/account-enums.js";

export const genderValidation = Joi.string()
  .valid(...GENDER_ENUM)
  .required()
  .messages({
    "string.base": "Gender must be a string",
    "string.empty": "Gender cannot be empty",
    "any.required": "Gender is required",
    "any.only": "enter valid gender value",
  });

export const accountTypeValidation = Joi.string()
  .valid(...ACCOUNT_TYPES)
  .required()
  .messages({
    "string.base": "account type must be a string",
    "string.empty": "account type cannot be empty",
    "any.required": "account type is required",
    "any.only": "enter valid account type value",
  });

export const classValidation = Joi.number()
  .valid(...CLASS_ENUM)
  .required()
  .messages({
    "string.base": "class must be a string",
    "string.empty": "class cannot be empty",
    "any.required": "class is required",
    "any.only": "enter valid class value",
  });

export const sectionValidation = Joi.string()
  .valid(...SECTION_ENUM)
  .messages({
    "string.base": "section must be a string",
    "string.empty": "section cannot be empty",
    "any.required": "section is required",
    "any.only": "enter valid section value",
  });

export const roleValidation = Joi.string()
  .valid(...SECTION_ENUM)
  .messages({
    "string.base": "section must be a string",
    "string.empty": "section cannot be empty",
    "any.required": "section is required",
    "any.only": "enter valid section value",
  });

export const ageValidation = Joi.number().integer().min(2).required().messages({
  "number.base": "Age must be a number",
  "number.integer": "Age must be an integer",
  "number.min": "Age must be at least 2 years",
  "any.required": "Age is required",
});

export const FileValidation = Joi.object({
  size: Joi.number()
    .max(2042880)
    .error(new Error("File size should not exceed 2MB")),
  mimetype: Joi.string()
    .valid("image/png", "image/jpeg", "application/pdf")
    .error(new Error("Invalid file upload, allowed (png, jpeg, pdf)")),
}).unknown(true);

export const DocumentsValidation = Joi.object({
  incCertificate: Joi.array().items(FileValidation).min(0),
  kycDocument: Joi.array().items(FileValidation).min(0),
  ownershipStructure: Joi.array().items(FileValidation).min(0),
  articleAssociation: Joi.array().items(FileValidation).min(0),
  ammendment: Joi.array().items(FileValidation).min(0),
  directorRegister: Joi.array().items(FileValidation).min(0),
  sharehodlerRegister: Joi.array().items(FileValidation).min(0),
  prodductsAndServices: Joi.array().items(FileValidation).min(0),
  otherDoc: Joi.array().items(FileValidation).min(0),
});

export const MasonLeadValidation = Joi.object({
  name: Joi.string().required(),
  companyName: Joi.string().required(),
  designation: Joi.string().allow(""),
  email: Joi.string().required(),
  phone: Joi.string().required(),
  service: Joi.string().required(),
  message: Joi.string().allow(""),
});
