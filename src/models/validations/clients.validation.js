import Joi from "joi";

import { contactValidationPattern } from "./validationPatterns.js";

export const ClientValidation = Joi.object({
  name: Joi.string().required(),
  location: Joi.object({
    city: Joi.string(),
    state: Joi.string(),
    address: Joi.string(),
    postalCode: Joi.string()
      .regex(/^[1-9][0-9]{5}$/)
      .message("Invalid postal code"),
  }),
  phone: Joi.string()
    .trim()
    .pattern(contactValidationPattern)
    .message("please enter valid organization phone number"),
  email: Joi.string().email().message("Invalid client email address"),
  administrator: Joi.object({
    name: Joi.string(),
    email: Joi.string().email(),
    contact: Joi.string()
      .trim()
      .pattern(contactValidationPattern)
      .message("please enter valid administrator phone number"),
  }),
  website: Joi.string().allow(""),
  about: Joi.string().min(50).max(255),
  termsAndConditions: Joi.bool().default(false),
  password: Joi.string().required(),
});

export const clientSearchQueryValidation = Joi.object({
  status: Joi.string().allow(""),
  name: Joi.string().allow(""),
  clientCode: Joi.string().allow(""),
  active: Joi.boolean().allow(""),
  verified: Joi.boolean().allow(""),
}).unknown(false);

export const updateCLientStatusValidation = Joi.object({
  status: Joi.string().required(),
  clientId: Joi.string().required(),
}).unknown(false);
