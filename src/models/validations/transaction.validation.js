import Joi from "joi";

export const createTransactionValidation = Joi.object({
  user: Joi.string().required(), // req.user (ObjectId as string)
  onBehalfOf: Joi.string().optional(), // may be null/undefined
  transactionBy: Joi.string().required(),

  // transactionId is in the model, but not set from req body in your snippet;
  // if it's generated server-side, omit it here or mark optional:
  transactionId: Joi.string().optional(),

  amount: Joi.number().required(),
  currency: Joi.string().trim().required(),

  description: Joi.string().optional(),
  purposeCode: Joi.string().optional(),

  // if you have STATUS_ENUMS in code, plug that array into .valid(...)
  status: Joi.string().trim().valid("PENDING", "SUCCESS", "FAILED").optional(),

  referenceId: Joi.string().optional(),

  // generic object for feeConfig – you can tighten this as needed
  feeConfig: Joi.object().unknown(true).optional(),

  // Map<string, string> → object with string values
  metadata: Joi.object().pattern(Joi.string(), Joi.string()).optional(),
});
