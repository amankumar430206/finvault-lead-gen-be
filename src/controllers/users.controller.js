import mongoose from "mongoose";
import { ROLES } from "../enums/roles.js";
import { BusinessDetails, UserPassport, Users } from "../models/Users.js";
import {
  SwiftDetailsValidation,
  UserValidation,
  updateUserStatusValidation,
} from "../models/validations/user.validation.js";

import { generateOTP, generateUserId } from "../services/codeGenerator.js";

import { KYC_STATUS, ONBOARDING_STAGES, ONBOARDING_STAGES_ENUM } from "../enums/onboarding.js";
import { getSignedObjectUrl, uploadDocument } from "../services/s3.js";

import { ACCOUNT_TYPE } from "../enums/account-enums.js";
import { DocumentsValidation } from "../models/validations/validations.js";
import { sendAccountApproveEmail, sendOTPEmail, sendStudentOnboardEmail } from "../services/sendEmail.js";

import ccService from "../api/cc-service.js";
import { PassportValidation } from "../models/validations/kyc.validation.js";
import { verifyPassport } from "../api/smartauth.service.js";

export default {
  // get users list
  list: async (req, res, next) => {
    try {
      const query = req.query;
      const filters = {};

      const page = parseInt(query.page) || 0;
      const size = parseInt(query.size) || 10;
      const skip = page * size;

      // apply filters, if found in query
      if (query.role) filters.role = query.role;
      if (query.status) filters.status = query.status;

      const kycFilters = query.kycStatus ? query.kycStatus.split(",") : null;

      if (query.kycStatus)
        filters.kycStatus = {
          $in: kycFilters,
        };

      if (query.searchQuery) {
        filters.$or = [];
        filters.$or.push({
          userId: { $regex: new RegExp(query.searchQuery, "i") },
        });
        filters.$or.push({
          email: { $regex: new RegExp(query.searchQuery, "i") },
        });
      }

      // find operation based on filters
      let users = await Users.find(filters)
        .populate(req.query.populate)
        .select("-verificationCode -password")
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(size);

      const totalUsers = await Users.countDocuments(filters);

      res.status(200).json({
        success: true,
        content: users,
        pagination: {
          totalUsers,
          totalPages: Math.ceil(totalUsers / size),
          currentPage: page,
          pageSize: size,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  getById: async (req, res, next) => {
    try {
      const { populate } = req.query;

      let user = await Users.findById(req.params.id)
        .select("-password -verificationCode -cancelled")
        .populate(populate);

      if (!user) {
        return res.status(404).json({
          msg: "user does not exits!",
          success: false,
        });
      }

      if (populate && populate.length && user.businessDetails) {
        const kycDocument = await getSignedObjectUrl(user.businessDetails.documents.kycDocument);
        const incCertificate = await getSignedObjectUrl(user.businessDetails.documents.incCertificate);
        const ownershipStructure = await getSignedObjectUrl(user.businessDetails.documents.ownershipStructure);
        const legalowners = await getSignedObjectUrl(user.businessDetails.documents.legalowners);
        const articleAssociation = await getSignedObjectUrl(user.businessDetails.documents.articleAssociation);
        const ammendment = await getSignedObjectUrl(user.businessDetails.documents.ammendment);
        const directorRegister = await getSignedObjectUrl(user.businessDetails.documents.directorRegister);
        const sharehodlerRegister = await getSignedObjectUrl(user.businessDetails.documents.sharehodlerRegister);
        const prodductsAndServices = await getSignedObjectUrl(user.businessDetails.documents.prodductsAndServices);
        const bankDocs = await getSignedObjectUrl(user.businessDetails.documents.bankDocs);
        const foundersForm = await getSignedObjectUrl(user.businessDetails.documents.foundersForm);
        const shareholderForm = await getSignedObjectUrl(user.businessDetails.documents.shareholderForm);
        const accDataAgreement = await getSignedObjectUrl(user.businessDetails.documents.accDataAgreement);
        const individualIdForm = await getSignedObjectUrl(user.businessDetails.documents.individualIdForm);
        const accOpenForm = await getSignedObjectUrl(user.businessDetails.documents.accOpenForm);
        const accIndividualForm = await getSignedObjectUrl(user.businessDetails.documents.accIndividualForm);
        const incCertificateFront = await getSignedObjectUrl(user.businessDetails.documents.incCertificateFront);
        const incCertificateBack = await getSignedObjectUrl(user.businessDetails.documents.incCertificateBack);
        const authCertificate = await getSignedObjectUrl(user.businessDetails.documents.authCertificate);
        const accFoundersForm = await getSignedObjectUrl(user.businessDetails.documents.accFoundersForm);

        const otherIdDocs = user.businessDetails.documents.otherIdDocs;
        const cifDocs = user.businessDetails.documents.cifDocs;
        if (otherIdDocs) {
          const _docs = [];
          for (const file of otherIdDocs) {
            const _u = await getSignedObjectUrl(file);
            _docs.push(_u);
          }
          user.businessDetails.documents.otherIdDocs = _docs;
        }
        if (cifDocs) {
          const _docs = [];
          for (const file of cifDocs) {
            const _u = await getSignedObjectUrl(file);
            _docs.push(_u);
          }
          user.businessDetails.documents.cifDocs = _docs;
        }
        user.businessDetails.documents.legalowners = legalowners;
        user.businessDetails.documents.ownershipStructure = ownershipStructure;
        user.businessDetails.documents.articleAssociation = articleAssociation;
        user.businessDetails.documents.ammendment = ammendment;
        user.businessDetails.documents.directorRegister = directorRegister;
        user.businessDetails.documents.sharehodlerRegister = sharehodlerRegister;
        user.businessDetails.documents.prodductsAndServices = prodductsAndServices;
        user.businessDetails.documents.bankDocs = bankDocs;
        user.businessDetails.documents.foundersForm = foundersForm;
        user.businessDetails.documents.shareholderForm = shareholderForm;
        user.businessDetails.documents.accDataAgreement = accDataAgreement;
        user.businessDetails.documents.individualIdForm = individualIdForm;
        user.businessDetails.documents.accOpenForm = accOpenForm;
        user.businessDetails.documents.kycDocument = kycDocument;
        user.businessDetails.documents.incCertificate = incCertificate;
        user.businessDetails.documents.incCertificateFront = incCertificateFront;
        user.businessDetails.documents.incCertificateBack = incCertificateBack;
        user.businessDetails.documents.authCertificate = authCertificate;
        user.businessDetails.documents.accFoundersForm = accFoundersForm;
        user.businessDetails.documents.accIndividualForm = accIndividualForm;
      }

      res.status(200).json({
        success: true,
        content: user,
      });
    } catch (err) {
      next(err);
    }
  },

  // create admin user
  createAdmin: async (req, res, next) => {
    try {
      const filter = [];
      if (req.body.email) filter.push({ email: req.body.email });

      // find user if exists
      const found = await Users.findOne({
        $or: filter,
      });

      if (found) {
        return res.status(400).json({
          msg: `Account already exists with the same email.`,
          success: false,
        });
      }

      let tempUser = {};

      // check for user role
      if (req.body.role) tempUser.role = req.body.role;
      const OTP = generateOTP();

      tempUser.firstName = req.body.firstName || req.body.businessName || "";
      tempUser.lastName = req.body.lastName;
      tempUser.email = req.body.email;

      tempUser.kycStatus = KYC_STATUS.ACTIVE;
      tempUser.userId = generateUserId();
      tempUser.password = tempUser.userId;
      tempUser.verificationCode = OTP;

      // only admin / agent
      tempUser.active = true;
      tempUser.status = ONBOARDING_STAGES.ACTIVE;

      // send sign in email noitification
      // await sendOTPEmail({
      //   to: tempUser.email,
      //   otp: tempUser.verificationCode,
      // });

      tempUser = new Users(tempUser);
      await tempUser.save();

      res.status(200).json({
        success: true,
        msg: "System User Created Successfully!",
      });
    } catch (err) {
      next(err);
    }
  },

  createStudent: async (req, res, next) => {
    try {
      const { error: UserError } = UserValidation.validate(req.body, {
        abortEarly: false, // show all errors
        stripUnknown: true, // remove extra fields
      });

      const { error: PassportError, value: passportValues } = PassportValidation.validate(req.body, {
        abortEarly: false, // show all errors
        stripUnknown: true, // remove extra fields
      });

      if (UserError || PassportError) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: [
            ...(UserError ? UserError.details.map((err) => err.message) : []),
            ...(PassportError ? PassportError.details.map((err) => err.message) : []),
          ],
        });
      }

      // find user if exists
      const found = await Users.findOne({
        email: req.body.email,
        role: ROLES.STUDENT,
      });

      if (found) {
        return res.status(400).json({
          msg: `Account already exists with the same email.`,
          success: false,
        });
      }

      let tempUser = {};
      let passport = {};

      // Call external API : SMARTAUTH API
      const passportData = await verifyPassport({
        passportNumber: passportValues.passportNumber,
        fileNumber: passportValues.fileNumber,
        dob: passportValues.dob,
      });

      if (passportData.status !== 1) {
        passport.verified = false;
      }

      // passport detials
      passport.passportNumber = passportValues.passportNumber;
      passport.fileNumber = passportValues.fileNumber;
      passport.dob = passportValues.dob;
      passport.details = passportData;

      const OTP = generateOTP();
      tempUser.role = ROLES.STUDENT;
      tempUser.firstName = req.body.firstName;
      tempUser.lastName = req.body.lastName;
      tempUser.email = req.body.email;
      tempUser.kycStatus = KYC_STATUS.PENDING;
      tempUser.userId = generateUserId();
      tempUser.password = tempUser.userId;
      tempUser.verificationCode = OTP;
      tempUser.active = true;
      tempUser.status = ONBOARDING_STAGES.ACTIVE;

      tempUser = new Users(tempUser);
      passport = new UserPassport(passport);

      tempUser.passport = passport._id;
      passport.user = tempUser._id;

      await passport.save();
      await tempUser.save();

      // send sign in email noitification
      await sendOTPEmail({
        to: tempUser.email,
        otp: tempUser.verificationCode,
      });

      await sendStudentOnboardEmail({
        to: tempUser.email,
        url: "htto://localhost:3000",
      });

      res.status(200).json({
        success: true,
        msg: passportData.status !== 1 ? "User Created Successfully, Verfication Pending" : "User Created Successfully",
      });
    } catch (err) {
      next(err);
    }
  },

  UpdateUserDetailKYC: async (req, res, next) => {
    try {
      // validation based on role
      const { error } = UserValidation.validate(req.body);

      if (error)
        return res.status(400).json({
          msg: error.details[0].message,
          success: false,
        });

      const { error: fileError } = DocumentsValidation.validate(req.files);

      if (fileError)
        return res.status(400).json({
          msg: fileError.message,
          success: false,
        });

      const filter = [];
      if (req.body.email) filter.push({ email: req.body.email });

      // find user if exists
      const tempUser = await Users.findOne({
        $or: filter,
      });

      if (!tempUser) {
        return res.status(400).json({
          msg: `User profile do not exists with the email.`,
          success: false,
        });
      }

      let businessDetails = {};
      const documents = {};

      let kycDocument = req.files && req.files["kycDocument"] ? req.files["kycDocument"][0] : null;
      let incCertificate = req.files && req.files["incCertificate"] ? req.files["incCertificate"][0] : null;
      let ownershipStructure = req.files && req.files["ownershipStructure"] ? req.files["ownershipStructure"][0] : null;
      let articleAssociation = req.files && req.files["articleAssociation"] ? req.files["articleAssociation"][0] : null;
      let ammendment = req.files && req.files["ammendment"] ? req.files["ammendment"][0] : null;
      let directorRegister = req.files && req.files["directorRegister"] ? req.files["directorRegister"][0] : null;
      let sharehodlerRegister =
        req.files && req.files["sharehodlerRegister"] ? req.files["sharehodlerRegister"][0] : null;
      let prodductsAndServices =
        req.files && req.files["prodductsAndServices"] ? req.files["prodductsAndServices"][0] : null;
      let otherDoc = req.files && req.files["otherDoc"] ? req.files["otherDoc"][0] : null;

      if (req.body.role === ROLES.ADMIN) {
        tempUser.active = true;
        tempUser.status = ONBOARDING_STAGES.APPROVED;
      }

      if (req.body.role !== ROLES.ADMIN && tempUser.accountType === ACCOUNT_TYPE.CORPORATE) {
        // business details
        businessDetails.businessName = req.body.businessName;
        businessDetails.businessTradeName = req.body.businessTradeName;
        businessDetails.businessType = req.body.businessType;
        businessDetails.businessNumber = req.body.businessNumber;
        businessDetails.businessContact = req.body.businessContact;
        businessDetails.businessPANGST = req.body.businessPANGST;
        businessDetails.website = req.body.website;
        businessDetails.about = req.body.about;
      }

      // business address
      businessDetails.country = req.body.country;
      businessDetails.city = req.body.city;
      businessDetails.state = req.body.state;
      businessDetails.zipcode = req.body.zipcode;
      businessDetails.address1 = req.body.address1;
      businessDetails.address2 = req.body.address2;

      // upload documents
      if (kycDocument) {
        kycDocument = await uploadDocument(kycDocument);
        documents.kycDocument = kycDocument.filename;
      }

      if (incCertificate) {
        incCertificate = await uploadDocument(incCertificate);
        documents.incCertificate = incCertificate.filename;
      }

      if (ownershipStructure) {
        ownershipStructure = await uploadDocument(ownershipStructure);
        documents.ownershipStructure = ownershipStructure.filename;
      }

      if (articleAssociation) {
        articleAssociation = await uploadDocument(articleAssociation);
        documents.articleAssociation = articleAssociation.filename;
      }

      if (ammendment) {
        ammendment = await uploadDocument(ammendment);
        documents.ammendment = ammendment.filename;
      }

      if (directorRegister) {
        directorRegister = await uploadDocument(directorRegister);
        documents.directorRegister = directorRegister.filename;
      }

      if (sharehodlerRegister) {
        sharehodlerRegister = await uploadDocument(sharehodlerRegister);
        documents.sharehodlerRegister = sharehodlerRegister.filename;
      }

      if (prodductsAndServices) {
        prodductsAndServices = await uploadDocument(prodductsAndServices);
        documents.prodductsAndServices = prodductsAndServices.filename;
      }

      if (otherDoc) {
        otherDoc = await uploadDocument(otherDoc);
        documents.otherDoc = otherDoc.filename;
      }

      businessDetails.documents = documents;
      businessDetails = new BusinessDetails(businessDetails);

      // save business details
      businessDetails = await businessDetails.save();

      tempUser.businessDetails = businessDetails._id;
      tempUser.kycStatus = KYC_STATUS.UPLOAD_KYC;
      await tempUser.save();
      console.log("user KYC updated..");

      res.status(200).json({
        success: true,
        msg: "KYC request has been rasied for verification.",
      });
    } catch (err) {
      next(err);
    }
  },
  updateKYC: async (req, res, next) => {
    try {
      const { error: fileError } = DocumentsValidation.validate(req.files);

      if (fileError)
        return res.status(400).json({
          msg: fileError.message,
          success: false,
        });

      // find user if exists
      let user = await Users.findById(req.body.user);

      if (!user) {
        return res.status(400).json({
          msg: `User Account do not exists!`,
          success: false,
        });
      }

      let businessDetails = {};
      const documents = {};

      let kycDocument = req.files && req.files["kycDocument"] ? req.files["kycDocument"][0] : null;
      let incCertificate = req.files && req.files["incCertificate"] ? req.files["incCertificate"][0] : null;
      let businessLogo = req.files && req.files["businessLogo"] ? req.files["businessLogo"][0] : null;

      // business details
      businessDetails.businessName = req.body.businessName;
      businessDetails.businessTradeName = req.body.businessTradeName;
      businessDetails.businessType = req.body.businessType;
      businessDetails.businessNumber = req.body.businessNumber;
      businessDetails.businessContact = req.body.businessContact;
      businessDetails.businessPANGST = req.body.businessPANGST;
      businessDetails.website = req.body.website;
      businessDetails.about = req.body.about;

      // business address
      businessDetails.country = req.body.country;
      businessDetails.city = req.body.city;
      businessDetails.state = req.body.state;
      businessDetails.zipcode = req.body.zipcode;
      businessDetails.address1 = req.body.address1;
      businessDetails.address2 = req.body.address2;
      businessDetails.passport = JSON.parse(req.body.passport || {});

      // documents
      if (kycDocument) {
        kycDocument = await uploadDocument(kycDocument);
        documents.kycDocument = kycDocument.filename;
        console.log("kyc document uploaded..");
      }

      if (businessLogo) {
        businessLogo = await uploadDocument(businessLogo);
        documents.businessLogo = businessLogo.filename;
        console.log("logo document uploaded..");
      }

      if (incCertificate) {
        incCertificate = await uploadDocument(incCertificate);
        documents.incCertificate = incCertificate.filename;
        console.log("inc document uploaded..");
      }

      businessDetails.documents = documents;
      businessDetails = new BusinessDetails(businessDetails);

      // save business details
      user.businessDetails = businessDetails._id;

      const accountDefaultCurrency = "USD";
      const accountName = accountDefaultCurrency + "-" + user.firstName;

      user = await user.save();
      businessDetails = await businessDetails.save();

      res.status(200).json({
        success: true,
        msg: "Please wait for 2 hours for KYC verification. Our team will reach out to you shortly.",
      });
    } catch (err) {
      next(err);
    }
  },

  signup: async (req, res, next) => {
    try {
      const filter = [];
      if (req.body.email) filter.push({ email: req.body.email });

      // find user if exists
      const found = await Users.findOne({
        $or: filter,
      });

      if (found) {
        return res.status(400).json({
          msg: `Account already exists with the same email.`,
          success: false,
        });
      }

      let tempUser = {};
      let businessDetails = {};
      const documents = {};

      // check for user role
      if (req.body.role) tempUser.role = req.body.role;
      const OTP = generateOTP();

      tempUser.kycStatus = KYC_STATUS.PENDING;
      tempUser.accountType = req.body.accountType;
      tempUser.firstName = req.body.firstName || req.body.businessName || "";
      tempUser.lastName = req.body.lastName;
      tempUser.email = req.body.email;
      tempUser.userId = generateUserId();
      tempUser.password = tempUser.userId;
      tempUser.verificationCode = OTP;

      businessDetails.identificationType = req.body.identificationType;
      businessDetails.identificationNo = req.body.identificationNo;

      businessDetails.businessName = req.body.businessName || "";
      businessDetails.businessNameAbr = req.body.businessNameAbr || "";
      businessDetails.taxCode = req.body.taxCode || "";

      businessDetails.services = JSON.parse(req.body.services);
      businessDetails.purpose = JSON.parse(req.body.purpose);
      businessDetails.regions = JSON.parse(req.body.regions);

      // address
      businessDetails.country = req.body.country;
      businessDetails.city = req.body.city;
      businessDetails.district = req.body.district;
      businessDetails.ward = req.body.ward;
      businessDetails.street = req.body.street;

      // handle documents
      let incCertificate = req.files && req.files["incCertificate"] ? req.files["incCertificate"][0] : null;

      if (incCertificate) {
        incCertificate = await uploadDocument(incCertificate);
        documents.incCertificate = incCertificate.filename;
      }

      // update documents
      businessDetails.documents = documents;
      businessDetails = new BusinessDetails(businessDetails);

      // only admin
      if (req.body.role === ROLES.ADMIN) {
        tempUser.active = true;
        tempUser.status = ONBOARDING_STAGES.APPROVED;
      }

      // send sign in email noitification
      await sendOTPEmail({
        to: tempUser.email,
        otp: tempUser.verificationCode,
      });

      tempUser.businessDetails = businessDetails._id;
      tempUser = new Users(tempUser);
      businessDetails.user = tempUser._id;

      // save datiails
      await businessDetails.save();
      await tempUser.save();

      res.status(200).json({
        success: true,
        msg: "Verification Email Sent Sucessfully!",
      });
    } catch (err) {
      next(err);
    }
  },

  registerSwift: async (req, res, next) => {
    try {
      const { userId } = req.body;

      const { error } = SwiftDetailsValidation.validate(req.body);
      if (error)
        return res.status(400).json({
          msg: error.details[0].message,
          success: false,
        });

      // check if client is present
      const user = await Users.findById(userId);
      if (!user)
        return res.status(400).json({
          msg: "user not found",
          success: false,
        });

      if (user.isSwift)
        return res.status(400).json({
          msg: "you are already a swift partner",
          success: false,
        });

      await Users.findOneAndUpdate(
        {
          _id: user._id,
        },
        {
          isSwift: true,
        },
      );

      await BusinessDetails.findOneAndUpdate(
        {
          _id: user.businessDetails,
        },
        {
          citizenship: req.body.citizenship,
          federalNumber: req.body.federalNumber,
          passportNumber: req.body.passportNumber,
          signature: req.body.signature,
        },
      );

      res.status(200).json({
        success: true,
        msg: "Thanks for Partnering with FinFan!",
      });
    } catch (err) {
      next(err);
    }
  },

  updateStatus: async (req, res, next) => {
    try {
      const { status, userId, deactivate, ccAccountId } = req.body;

      if (!ccAccountId && ONBOARDING_STAGES.APPROVED === status)
        return res.status(400).json({
          msg: "Something Went Wrong, Please Try Again.",
          success: false,
        });

      const { error } = updateUserStatusValidation.validate(req.body);
      if (error)
        return res.status(400).json({
          msg: error.details[0].message,
          success: false,
        });

      // check if status is valid
      if (!ONBOARDING_STAGES_ENUM.includes(status))
        return res.status(400).json({
          msg: "bad request",
          success: false,
        });

      // check if client is present
      const user = await Users.findById(userId);
      if (!user)
        return res.status(400).json({
          msg: "user not found",
          success: false,
        });

      let verified = status !== ONBOARDING_STAGES.REJECTED;
      let active = deactivate ? false : true;

      const result = await Users.findOneAndUpdate(
        {
          _id: userId,
        },
        {
          status,
          verified,
          active,
          ccAccountId: ccAccountId || "",
        },
      );

      if (status !== ONBOARDING_STAGES.APPROVED)
        return res.status(200).json({
          success: true,
          msg: "Status updated successfully",
        });

      await sendAccountApproveEmail({
        to: `${user.email} ${process.env.ADMIN_EMAIL}`,
        userId: user.userId,
        password: user.userId,
        clientName: `${user.firstName} ${user.lastName}`,
      });

      res.status(200).json({
        success: true,
        msg: "Status updated successfully",
      });
    } catch (err) {
      next(err);
    }
  },

  mapCCAccount: async (req, res, next) => {
    try {
      const { userId, ccAccountId } = req.body;

      if (!ccAccountId || !userId)
        return res.status(400).json({
          msg: "bad request",
          success: false,
        });

      // check if client is present
      const user = await Users.findById(userId);
      if (!user)
        return res.status(400).json({
          msg: "user not found",
          success: false,
        });

      await Users.findOneAndUpdate(
        {
          _id: userId,
        },
        {
          ccAccountId,
        },
      );

      res.status(200).json({
        success: true,
        msg: "Account is activated!",
      });
    } catch (err) {
      next(err);
    }
  },

  setPin: async (req, res, next) => {
    try {
      const { userId, password } = req.body;

      // validate tbe password
      let user;
      // Check if the identifier is a valid ObjectId
      // find user with userId identifier
      if (mongoose.Types.ObjectId.isValid(userId)) {
        user = await Users.findOne({ _id: userId });
      } else {
        // If not a valid ObjectId, assume it's a username
        user = await Users.findOne({ userId: userId });
      }

      if (!user)
        return res.status(400).json({
          msg: "bad request",
          success: false,
        });

      // Update the password
      user.password = password;

      // Save the updated user
      const saved = await user.save();

      // send email for password change
      // trigger email here

      res.status(200).json({
        success: true,
        content: {
          msg: "PIN set successfully",
          content: saved,
          success: true,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  statistics: async (req, res, next) => {
    try {
      const evaluation = await Users.aggregate([
        {
          $match: {
            role: ROLES.USER,
            // isSwift: req.query?.isSwift ? true : false,
          },
        },
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            totalActiveUsers: {
              $sum: { $cond: [{ $eq: ["$active", true] }, 1, 0] },
            },
            totalPendingUsers: {
              $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
            },
            totalDisabledUsers: {
              $sum: { $cond: [{ $eq: ["$active", false] }, 1, 0] },
            },
          },
        },
        {
          $project: {
            _id: 0,
            totalUsers: 1,
            totalActiveUsers: 1,
            totalPendingUsers: 1,
            totalDisabledUsers: 1,
          },
        },
      ]);

      const result = {
        ...evaluation[0],
      };

      res.status(200).json({
        success: true,
        content: result,
      });
    } catch (err) {
      next(err);
    }
  },

  statisticsSystemUsers: async (req, res, next) => {
    try {
      const evaluation = await Users.aggregate([
        {
          $match: {
            accountType: ACCOUNT_TYPE.SYSTEM,
          },
        },
        {
          $group: {
            _id: { $toLower: "$role" }, // normalize role to lowercase
            count: { $sum: 1 },
          },
        },
        {
          $facet: {
            roleCounts: [
              {
                $project: {
                  _id: 0,
                  k: "$_id",
                  v: "$count",
                },
              },
            ],
            totalCount: [
              {
                $group: {
                  _id: null,
                  total: { $sum: "$count" },
                },
              },
            ],
          },
        },
        {
          $project: {
            data: {
              $mergeObjects: [{ $arrayElemAt: ["$totalCount", 0] }, { $arrayToObject: "$roleCounts" }],
            },
          },
        },
        {
          $replaceRoot: {
            newRoot: "$data",
          },
        },
      ]);

      const result = {
        ...evaluation[0],
      };

      res.status(200).json({
        success: true,
        content: result,
      });
    } catch (err) {
      next(err);
    }
  },

  getIbanByAccount: async (req, res, next) => {
    try {
      const ccAccountId = req.query.ccAccountId;

      if (!ccAccountId) {
        return res.status(404).json({
          success: true,
          msg: "cc account not found",
        });
      }

      const ibanData = await ccService.getIbanByAccount(ccAccountId);
      res.status(200).json({
        success: true,
        content: ibanData,
      });
    } catch (err) {
      next(err);
    }
  },
};
