import { customAlphabet } from "nanoid";

// Define a custom alphabet including uppercase letters and numbers
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const otpCharacters = "0123456789";

export const generateCode = (prefix = "", length = 6) => {
  // Create a nanoid generator with the custom alphabet
  const nanoid = customAlphabet(alphabet, length);
  const code = prefix + nanoid();
  return code;
};

export const getAccountNumber = () => generateCode("MTP", 12);
export const getTransactionId = () => generateCode("T", 16);
export const generateUserId = () => generateCode("MUI", 8);
export const generateSystemUserId = () => generateCode("MSU", 8);
export const generateOTP = customAlphabet(otpCharacters, 6);
