import { genSalt, hash } from "bcrypt";

export const Encrypt = async (key) => {
  // Update the password
  const salt = await genSalt(10);
  const hashed = await hash(key, salt);
  return hashed;
};
