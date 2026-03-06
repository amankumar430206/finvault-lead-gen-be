import Joi from "joi";

export const AmountValidation = Joi.alternatives().try(
  Joi.string().regex(/^\d+(\.\d+)?$/), // Accepts strings with numeric values
  Joi.number().precision(2).strict().greater(0) // Accepts numbers with numeric values
);

const objectIdSchema = Joi.string().regex(/^[0-9a-fA-F]{24}$/);

export const RequestPrefundValidation = Joi.object({
  account: objectIdSchema.required(),
  requestedBy: objectIdSchema.required(),
  amount: AmountValidation,
  description: Joi.string().required(),
}).unknown(true);

export const RequestCardValidation = Joi.object({
  requestedBy: objectIdSchema.required(),
  details: Joi.object(),
}).unknown(true);

export const RequestAccountActiveValidation = Joi.object({
  account: objectIdSchema.required(),
  requestedBy: objectIdSchema.required(),
  country: Joi.string().required(),
  referenceNo: Joi.string().required(),
  documentTxt: Joi.string().allow(""),
  documentPdf: Joi.string().allow(""),
}).unknown(true);

export const RequestPaymentValidation = Joi.object({
  requestedBy: objectIdSchema.required(),
  ccObject: Joi.required(),
  ccPayload: Joi.required(),
}).unknown(true);

export const RequestPaymentUpdateValidation = Joi.object({
  _id: objectIdSchema.required(),
  updatedBy: objectIdSchema.required(),
  ccObject: Joi.required(),
  ccPayload: Joi.required(),
}).unknown(true);

export const UploadAccountActivationReceipt = Joi.object({
  account: objectIdSchema.required(),
  document: Joi.string().allow(""),
}).unknown(true);

export const ApproveRequestPrefundValidation = Joi.object({
  requestId: objectIdSchema.required(),
  approvedAmount: AmountValidation,
}).unknown(true);
