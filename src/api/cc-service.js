// cc-service.js
import axios from "axios";

const CC_API_BASE = process.env.CC_API_URL;
const CC_API_KEY = process.env.CC_API_KEY;
const CC_LOGIN_ID = process.env.CC_LOGIN_ID;

let authToken = null;

export const authenticate = async () => {
  try {
    const response = await axios.post(`${CC_API_BASE}/authenticate/api`, {
      login_id: CC_LOGIN_ID,
      api_key: CC_API_KEY,
    });

    authToken = response.data.auth_token;
    return authToken;
  } catch (error) {
    throw new Error("Currencycloud auth failed: " + error.message);
  }
};

export const getCCAuthToken = async () => {
  if (!authToken) {
    await authenticate();
  }
  return authToken;
};

const createAccount = async (accountData) => {
  const token = await getCCAuthToken();

  try {
    const response = await axios.post(
      `${CC_API_BASE}/accounts/create`,
      accountData,
      {
        headers: {
          "X-Auth-Token": token,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error creating account:",
      error.response?.data || error.message
    );
    throw new Error(
      error.response?.data?.error_messages || "Failed to create account"
    );
  }
};

const getIbanByAccount = async (accountId) => {
  const token = await getCCAuthToken();

  try {
    const response = await axios.get(
      `${CC_API_BASE}/ibans/find?account_id=${accountId}`,
      {
        headers: {
          "X-Auth-Token": token,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error fetching IBAN:",
      error.response?.data || error.message
    );
    throw new Error("Failed to fetch IBAN");
  }
};

export default {
  authenticate,
  createAccount,
  getIbanByAccount,
};
