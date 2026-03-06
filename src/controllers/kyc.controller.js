import { verifyPAN, verifyPassport } from "../api/smartauth.service.js";
import { UserPan, UserPassport, Users } from "../models/Users.js";
import { PanValidation, PassportValidation } from "../models/validations/kyc.validation.js";

export default {
  passport: async (req, res, next) => {
    try {
      // req validation for passport details
      const { error, value } = PassportValidation.validate(req.body, {
        abortEarly: false, // show all errors
        stripUnknown: true, // remove extra fields
      });

      if (error) {
        return res.status(400).json({
          success: false,
          msg: "Passport Validation failed",
          errors: error.details.map((err) => err.message),
        });
      }

      const savedPassport = await UserPassport.findOne({ user: req.body.user });
      if (!savedPassport) {
        return res.status(400).json({
          success: false,
          msg: "Passport Not Found / Matched",
        });
      }

      const user = await Users.findById({ _id: req.body.user });

      if (!user) {
        return res.status(400).json({
          success: false,
          msg: "User Not Matched",
        });
      }

      const { passportNumber, fileNumber, dob } = value;

      // Call external API : SMARTAUTH API
      const passportData = await verifyPassport({
        passportNumber,
        fileNumber,
        dob,
      });

      if (passportData.status !== 1) {
        return res.status(400).json({
          success: false,
          msg: passportData?.message || "Passport Verification Failed",
          content: passportData,
        });
      }

      savedPassport.details = passportData;
      // to be marked while confirming
      // savedPassport.verified = true;
      await savedPassport.save();

      console.log("passportData", passportData);

      return res.status(200).json({
        success: true,
        msg: "Passport Verified Successfully",
        content: passportData,
      });
    } catch (err) {
      next(err);
    }
  },

  confirmPassport: async (req, res, next) => {
    try {
      const savedPassport = await UserPassport.findOne({ user: req.body.user });
      if (!savedPassport) {
        return res.status(400).json({
          success: false,
          msg: "Passport Not Found / Matched",
        });
      }

      const user = await Users.findById({ _id: req.body.user });
      if (!user) {
        return res.status(400).json({
          success: false,
          msg: "User Not Matched",
        });
      }

      savedPassport.verified = true;
      await savedPassport.save();

      return res.status(200).json({
        success: true,
        msg: "Passport Verified Successfully",
      });
    } catch (err) {
      next(err);
    }
  },
  pan: async (req, res, next) => {
    try {
      // req validation
      const { error, value } = PanValidation.validate(req.body, {
        abortEarly: false, // show all errors
        stripUnknown: true, // remove extra fields
      });

      const { panNumber } = value;

      if (error) {
        return res.status(400).json({
          success: false,
          msg: "PAN Validation failed",
          errors: error.details.map((err) => err.message),
        });
      }

      const savedPan = await UserPan.findOneAndUpdate(
        { user: req.body.user }, // filter
        {
          $set: {
            user: req.body.user,
            panNumber: panNumber,
            verified: true,
          },
        }, // update data
        { new: true, upsert: true }, // options
      );

      const user = await Users.findById({ _id: req.body.user });

      if (!user) {
        return res.status(400).json({
          success: false,
          msg: "User Not Matched",
        });
      }

      // Call external API : SMARTAUTH API
      const panData = await verifyPAN({
        panNumber,
      });

      if (panData?.status !== "1" && panData?.message !== "success") {
        return res.status(400).json({
          success: false,
          // msg: panData?.message || "PAN Verification Failed",
          msg: panData?.message || "PAN Verification Failed",
          content: panData,
        });
      }

      savedPan.details = panData;
      user.pan = savedPan._id;

      await savedPan.save();
      await user.save();

      // save and create PAN data

      return res.status(200).json({
        success: true,
        msg: "PAN Verified Successfully",
        content: panData,
      });
    } catch (err) {
      next(err);
    }
  },

  confirmPan: async (req, res, next) => {
    try {
      const savedPassport = await UserPassport.findOne({ user: req.body.user });
      if (!savedPassport) {
        return res.status(400).json({
          success: false,
          msg: "Passport Not Found / Matched",
        });
      }

      const user = await Users.findById({ _id: req.body.user });
      if (!user) {
        return res.status(400).json({
          success: false,
          msg: "User Not Matched",
        });
      }

      savedPassport.verified = true;
      await savedPassport.save();

      return res.status(200).json({
        success: true,
        msg: "Passport Verified Successfully",
      });
    } catch (err) {
      next(err);
    }
  },
};
