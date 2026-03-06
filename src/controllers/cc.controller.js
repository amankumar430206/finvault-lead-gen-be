import { authenticate } from "../api/cc-service.js";

export default {
  getToken: async (req, res, next) => {
    try {
      // generate cc token
      const token = await authenticate();

      res.status(200).json({
        success: true,
        content: {
          token: token,
        },
      });
    } catch (err) {
      next(err);
    }
  },
};
