import JWT from "jsonwebtoken";
const { verify } = JWT;

export const decodeToken = async (token) => {
  const decoded = verify(token, process.env.AUTH_SECRET_KEY);
  return decoded;
};
