import { Users } from "../models/Users.js";
import { getWelcomeMessage } from "../services/greeting.js";

import { ONBOARDING_STAGES } from "../enums/onboarding.js";
import { UserLoginValidation } from "../models/validations/auth.validation.js";

export default {
  create: async (req, res, next) => {
    try {
      // req validation
      const { error } = UserLoginValidation.validate(req.body);

      if (error)
        return res.status(400).json({
          msg: error.details[0].message,
          success: false,
        });

      const { userId, password } = req.body;

      const user = await Users.findOne({
        $or: [
          {
            userId: userId,
          },
          {
            email: userId,
          },
        ],
      });

      // check for invalid user
      if (!user)
        return res.status(400).json({
          msg: "bad request",
          success: false,
        });

      if (
        !user.active ||
        user.status === ONBOARDING_STAGES.BLOCKED ||
        user.status === ONBOARDING_STAGES.REJECTED ||
        user.status === ONBOARDING_STAGES.INACTIVE
      )
        return res.status(403).json({
          msg: "Account is not active at the moment, contact support or admin.",
          success: false,
        });

      // verify password
      const matched = user.verifyPassword(password);

      if (!matched)
        return res.status(400).json({
          msg: "invalid credentials",
          success: false,
        });

      // generate token
      const token = await user.generateToken();

      // create session

      res.status(200).json({
        success: true,
        msg: getWelcomeMessage() || "Welcome to FinFan! 👋",
        content: {
          token: token,
          id: user._id,
          role: user.role,
        },
      });
    } catch (err) {
      next(err);
    }
  },
};
