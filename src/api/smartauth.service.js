import axios from "axios";

const smartAuthClient = axios.create({
  baseURL: process.env.SMARTAUTH_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    authkey: process.env.SMARTAUTH_KEY,
  },
});

/**
 * Verify passport via SmartAuth
 */
export const verifyPassport = async ({ passportNumber, fileNumber, dob, consent = "Y", consent_text = "" }) => {
  try {
    const response = await smartAuthClient.post("/MLST", {
      passport_number: passportNumber,
      file_number: fileNumber,
      dob,
      consent: consent || "Y",
      consent_text:
        consent_text ||
        "We confirm that we have obtained the consent of the respective customer to fetch their details by using their Passport Number, File Number and Date of Birth and the customer is aware of the purpose for which their data is sought for being processed and have given their consent for the same and such consent is currently valid and not withdrawn.",
    });

    return response.data;
  } catch (error) {
    // Normalize error
    throw {
      status: error.response?.status || 500,
      message: error.response?.data?.message || "SmartAuth passport verification failed",
      raw: error.response?.data,
    };
  }
};

/**
 * Verify PAN via SmartAuth
 */
export const verifyPAN = async ({ panNumber }) => {
  try {
    const response = await smartAuthClient.post("/R2RZ/v2", {
      pan: panNumber,
    });

    return response.data;
  } catch (error) {
    // Normalize error
    console.error("PAN ERROR", error?.response);
    throw {
      status: error.response?.status || 500,
      message: error.response?.data?.message || "SmartAuth passport verification failed",
      raw: error.response?.data,
    };
  }
};
