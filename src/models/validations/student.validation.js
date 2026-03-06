import Joi from "joi";

import {
  genderValidation,
  classValidation,
  sectionValidation,
  ageValidation,
} from "./validations.js";

export const StudentValidation = Joi.object({
  client: Joi.string().required(), // Assuming client ID is a string
  rollNumber: Joi.string().required().messages({
    "any.required": "Roll Nunmber is required.",
    "string.base": "Roll Nunmber must be a string.",
    "string.empty": "Roll Nunmber cannot be empty.",
  }),
  age: ageValidation,
  class: classValidation,
  section: sectionValidation,
  gender: genderValidation,
  firstName: Joi.string().required(),
  lastName: Joi.string(),
}).unknown(true);

export const StudentListValidation = Joi.array().items(StudentValidation);
