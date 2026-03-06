import Joi from "joi";

export const PassportValidation = Joi.object({
  passportNumber: Joi.string()
    .trim()
    .uppercase()
    // .pattern(/^[A-Z]{1}[0-9]{7}$/) // 1 letter + 7 digits
    .required()
    .messages({
      "string.pattern.base": "Passport must be 1 letter followed by 7 digits (e.g. T1234567)",
    }),

  fileNumber: Joi.string()
    .trim()
    .uppercase()
    // .pattern(/^[A-Z]{2}[0-9]{13}$/) // 2 letters + 13 digits
    .required()
    .messages({
      "string.pattern.base": "File number must be 2 letters followed by 13 digits (e.g. UP1234567890123)",
    }),

  dob: Joi.string()
    .trim()
    .pattern(/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d{2}$/) // DD/MM/YYYY
    .required()
    .messages({
      "string.pattern.base": "DOB must be in DD/MM/YYYY format (e.g. 01/01/1999)",
    }),
}).unknown(true);

export const PanValidation = Joi.object({
  panNumber: Joi.string().trim().uppercase().required().messages({
    "string.pattern.base": "PAN must be 5 letters followed by 4 digits and 1 letter (e.g. ABCDE1234F)",
  }),
}).unknown(true);
