import Joi from "joi";

export const UserValidation = Joi.object({
  firstName: Joi.string().min(1).max(50).trim().allow(""),
  lastName: Joi.string().max(50).trim(),
  email: Joi.string().email().message("Invalid client email address").required(),
}).unknown(true);

export const updateUserStatusValidation = Joi.object({
  status: Joi.string().required(),
  userId: Joi.string().required(),
  ccAccountId: Joi.string().allow(""),
  deactivate: Joi.boolean().allow(""),
}).unknown(false);

export const businessDetailsValidation = Joi.object({
  businessName: Joi.string().required(),
  businessTradeName: Joi.string(),
  businessType: Joi.string().required(),
  businessNumber: Joi.string().required(),
  businessContact: Joi.string().required(),
  businessPANGST: Joi.string().required(),
  website: Joi.string().uri(),
  about: Joi.string(),
  // Business address
  country: Joi.string().required(),
  city: Joi.string().required(),
  state: Joi.string().required(),
  zipcode: Joi.string().required(),
  address1: Joi.string().required(),
  address2: Joi.string(),
  // Documents
  kycDocument: Joi.string().allow(""),
  businessLogo: Joi.string().allow(""),
  incCertificate: Joi.string().allow(""),
});

export const SwiftDetailsValidation = Joi.object({
  userId: Joi.string().required(),
  citizenship: Joi.string().required(),
  passportNumber: Joi.string().required(),
  federalNumber: Joi.string().allow(""),
  signature: Joi.string().required(),
});
