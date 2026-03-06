import { BusinessDetails, Users } from "../models/Users.js";
import { MasonLeadValidation } from "../models/validations/validations.js";
import { sendMasconsEmail } from "../services/sendEmail.js";
export default {
  register: async (req, res, next) => {
    try {
      const { error } = MasonLeadValidation.validate(req.body);
      if (error)
        return res.status(400).json({
          msg: error.details[0].message,
          success: false,
        });

      // send email
      await sendMasconsEmail({
        to: "pankaj@mascons.in",
        data: req.body,
      });
      console.log("mascons lead email sent..");

      res.status(200).json({
        success: true,
        msg: "Thanks you, Mascons team will reach you shorlty!",
      });
    } catch (err) {
      next(err);
    }
  },
};
