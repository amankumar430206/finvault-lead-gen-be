import { Users } from "../models/Users.js";
import { generateCode } from "../services/codeGenerator.js";
import { getWelcomeMessage } from "../services/greeting.js";
import { sendAccountEmail, sendResetPasswordEmail } from "../services/sendEmail.js";

import requestIp from "request-ip";
import { KYC_STATUS, ONBOARDING_STAGES } from "../enums/onboarding.js";
import { ResetPasswordValidation, UserLoginValidation } from "../models/validations/auth.validation.js";

export default {
  // user authentication
  userLogin: async (req, res, next) => {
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

      console.log("user login attempt..", user);

      // check for invalid user
      if (!user)
        return res.status(400).json({
          msg: "bad request",
          success: false,
        });

      if (!user.active || user.status === ONBOARDING_STAGES.BLOCKED || user.status === ONBOARDING_STAGES.REJECTED)
        return res.status(403).json({
          msg: "user is not active at the moment, contact support or admin.",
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
      const IP = requestIp.getClientIp(req);
      const token = await user.generateToken(IP);

      const userObj = user.toObject();
      delete userObj.password;
      delete userObj.verificationCode;

      res.status(200).json({
        success: true,
        msg: getWelcomeMessage() || "Welcome! 👋",
        content: {
          token: token,
          role: user.role,
          user: userObj,
        },
      });
    } catch (err) {
      next(err);
    }
  },
  resetPassword: async (req, res, next) => {
    try {
      const { error } = ResetPasswordValidation.validate(req.body);

      if (error)
        return res.status(400).json({
          msg: error.details[0].message,
          success: false,
        });

      const { userId } = req.body;

      const newPassword = generateCode("MNT", 4);
      let user = await Users.findOne({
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

      if (!user.active)
        return res.status(400).json({
          msg: "Account is not verified!",
          success: false,
        });

      user = await Users.findOneAndUpdate(
        {
          userId: user.userId,
        },
        { password: newPassword },
        {
          new: true,
        },
      );

      await sendResetPasswordEmail({
        to: user.email,
        userId: user.userId,
        password: newPassword,
      });
      console.log("reset password email sent..", { userId, newPassword });

      res.status(200).json({
        success: true,
        msg: "Your password has been reset. Please check your email.",
      });
    } catch (err) {
      next(err);
    }
  },

  updatePassword: async (req, res, next) => {
    try {
      const { error } = ResetPasswordValidation.validate(req.body);

      if (error)
        return res.status(400).json({
          msg: error.details[0].message,
          success: false,
        });

      const { userId, oldPassword, newPassword } = req.body;

      const user = await Users.findOne({
        userId: userId,
      });

      // check for invalid user
      if (!user)
        return res.status(400).json({
          msg: "bad request",
          success: false,
        });

      if (!user.active)
        return res.status(400).json({
          msg: "User is not verified!",
          success: false,
        });

      user = await Users.findOneAndUpdate(
        {
          userId: user.userId,
        },
        { password: newPassword },
        {
          new: true,
        },
      );

      await sendResetPasswordEmail({
        to: user.email,
        userId: user.userId,
        password: newPassword,
      });
      console.log("update password email sent..", { userId, newPassword });

      res.status(200).json({
        success: true,
        msg: "Your password has been updated.",
      });
    } catch (err) {
      next(err);
    }
  },

  verifyOTP: async (req, res, next) => {
    try {
      const { email, verificationCode } = req.body;

      const user = await Users.findOne({
        email,
        verificationCode,
      });

      // check for invalid user
      if (!user)
        return res.status(400).json({
          msg: "Invalid OTP Verification!",
          success: false,
        });

      if (!user.verificationCode)
        return res.status(400).json({
          msg: "Email cannot be verified!",
          success: false,
        });

      user.active = true;
      user.verificationCode = "";
      user.kycStatus = KYC_STATUS.PENDING;

      await user.save();

      // send sign in email noitification
      await sendAccountEmail({
        to: user.email,
        userId: user.userId,
        password: user.userId,
        clientName: `${user.firstName} ${user.lastName}`,
      });
      console.log("onboard email sent..");

      res.status(200).json({
        success: true,
        msg: "Registration completed successfully, Please check your email for login credentials.",
      });
    } catch (err) {
      next(err);
    }
  },
};
