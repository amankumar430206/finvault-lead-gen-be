import Joi from "joi";

export const AccountOpeningValid = Joi.object({
  user: Joi.string().required(),
  currency: Joi.string().required(),
}).unknown(true);

export const PoolAccountOpeningValidate = Joi.object({
  currency: Joi.string().required(),
}).unknown(true);

export const UpdateBalanceValidation = Joi.object({
  accountId: Joi.string().required(),
  balance: Joi.number().required(),
}).unknown(true);

export const UpdateAccStatusValidation = Joi.object({
  requestId: Joi.string().required(),
  status: Joi.string().required(),
}).unknown(true);

export const UpdateReqStatusValidation = Joi.object({
  requestId: Joi.string().required(),
  status: Joi.string().required(),
}).unknown(true);
