import Joi from "joi";

export const AmountValidation = Joi.alternatives().try(
  Joi.string().regex(/^\d+(\.\d+)?$/), // Accepts strings with numeric values
  Joi.number().precision(2).strict().greater(0) // Accepts numbers with numeric values
);

const objectIdSchema = Joi.string().regex(/^[0-9a-fA-F]{24}$/);

export const TransferAccountsValidation = Joi.object({
  senderAccountId: objectIdSchema.required(),
  receiverAccountId: objectIdSchema.required(),
}).unknown(true);

export const TransferValidation = Joi.object({
  senderAccountId: objectIdSchema.required(),
  receiverAccountId: objectIdSchema.required(),
  amount: AmountValidation,
  description: Joi.string().required(),
}).unknown(true);
