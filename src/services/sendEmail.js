import ejs from "ejs";
import nodemailer from "nodemailer";

import { dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.OTP_EMAIL,
    pass: process.env.OTP_PASS,
  },
});

export const triggerEmail = async ({ to = "", OTP = "" }) => {
  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    subject: "OTP Verification | FinFan", // Subject line
    text: `Your One Time Password is : ${OTP}`, // plain text body
  });
  return info;
};

export const sendClientOnboardRequestEmail = async ({ to = "", link = "" }) => {
  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    subject: "Client Onboarding Verification | FinFan", // Subject line
    text: `click here to confirm your onboarding request : ${link}`, // plain text body
  });
  return info;
};

export const sendAccountEmail = async ({ to = "", password = "", userId = "", clientName = "" }) => {
  // prepare html template
  const html = await renderEmailTemplate({ userId, password, clientName });

  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    cc: [process.env.ADMIN_EMAIL, process.env.OTP_EMAIL],
    subject: "Myntpe | Account Sign In", // Subject line
    html: html,
  });
  return info;
};

export const sendNewSystemUserEmail = async ({ to = "", password = "", userId = "", name = "", role = "" }) => {
  // prepare html template
  const html = await renderSystemUserEmail({ userId, password, name, role });

  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    cc: [process.env.ADMIN_EMAIL, process.env.OTP_EMAIL],
    subject: "Myntpe | System User Created", // Subject line
    html: html,
  });
  return info;
};

export const sendOTPEmail = async ({ to = "", otp = "" }) => {
  // prepare html template
  const html = await renderOTPEmailTemplate({ otp });

  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    cc: [process.env.ADMIN_EMAIL, process.env.OTP_EMAIL],
    subject: "Myntpe | Email Verification", // Subject line
    html: html,
  });
  return info;
};

export const sendStudentOnboardEmail = async ({ to = "", data }) => {
  // prepare html template
  const html = await renderStudentOnboardEmail(data);

  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    cc: [process.env.ADMIN_EMAIL, process.env.OTP_EMAIL],
    subject: "Myntpe | Onboarding Completed", // Subject line
    html: html,
  });
  return info;
};

export const sendMasconsEmail = async ({ to = "", data = null }) => {
  // prepare html template
  const html = await renderMasconLeadEmail({ data });

  const info = transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    subject: "Mascons | Registration", // Subject line
    html: html,
  });
  return info;
};

export const sendAccountApproveEmail = async ({ to = "", password = "", userId = "", clientName = "" }) => {
  // prepare html template
  const html = await renderAccountApproveEmailTemplate({
    userId,
    password,
    clientName,
  });

  console.log("sending email..");
  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    subject: "Myntpe | Account Approved ✅", // Subject line
    html: html,
  });
  return info;
};

export const sendResetPasswordEmail = async ({ to = "", password = "", userId = "" }) => {
  // prepare html template
  const html = await renderResetPasswordTemplate({ userId, password });

  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    subject: "Password Reset | FinFan", // Subject line
    html: html,
  });
  return info;
};

export const sendAccountReceiptUploaddEmail = async ({ to = "", clientName = "" }) => {
  // prepare html template
  const html = await renderAccountReceiptUploadTemplate({ clientName });

  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    cc: [process.env.ADMIN_EMAIL, process.env.OTP_EMAIL],
    subject: "Receipt Upload Acknowledgement - Account Activation | FinFan", // Subject line
    html: html,
  });
  return info;
};

export const sendKycUpdateEmail = async ({ to = "", clientName = "", description = "" }) => {
  // prepare html template
  const html = await renderKycUpdateTemplate({ clientName, description });

  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    cc: [process.env.ADMIN_EMAIL],
    subject: "Myntpe | Action Required", // Subject line
    html: html,
  });
  return info;
};

export const sendKycConfirmationEmail = async ({ to = "", clientName = "", description = "" }) => {
  // prepare html template
  const html = await renderKycConfirmationTemplate({ clientName, description });

  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    cc: [process.env.ADMIN_EMAIL],
    subject: "Myntpe | KYC Confirmed", // Subject line
    html: html,
  });
  return info;
};

export const sendKycCorporateEmailTemplate = async ({
  to = [""],
  merchantName = "",
  bankContactName = "",
  businessDetails = {},
  attachments = [],
}) => {
  // prepare html template
  const html = await renderKycCorporateEmailTemplate({
    merchantName,
    bankContactName,
    businessDetails,
  });

  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    cc: [process.env.ADMIN_EMAIL],
    subject: `[BestWay] Submission of KYC Documents(Corporate) for ${merchantName}`,
    html: html,
    attachments,
  });

  console.log("sent email logs : ", info);
  return info;
};

export const sendKycIndividualEmailTemplate = async ({
  to = [""],
  merchantName = "",
  bankContactName = "",
  businessDetails = {},
  attachments = [],
}) => {
  // prepare html template
  const html = await renderIndividualEmailTemplate({
    merchantName,
    bankContactName,
    businessDetails,
  });

  const info = await transporter.sendMail({
    from: process.env.OTP_EMAIL, // sender address
    to: to, // list of receivers
    cc: [process.env.ADMIN_EMAIL],
    subject: `[BestWay] Submission of KYC Documents(Individual) for ${merchantName}`,
    html: html,
    attachments,
  });
  return info;
};

/**
 *+===============================================
  RENDER TEMPLATES
 *+===============================================
 */

// Render EJS template for email
async function renderEmailTemplate(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendPasswordEmailer.ejs";

    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}

async function renderSystemUserEmail(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendSystemUserCreationEmail.ejs";

    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}

async function renderOTPEmailTemplate(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendOTPEmailer.ejs";

    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}

async function renderStudentOnboardEmail(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendStudentOnboardEmail.ejs";

    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}

// Render EJS template for email
async function renderMasconLeadEmail(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendMasconsEmail.ejs";

    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}

async function renderAccountApproveEmailTemplate(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendAccountApproveEmailer.ejs";

    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}

async function renderResetPasswordTemplate(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendResetPasswordEmailer.ejs";

    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}

async function renderAccountReceiptUploadTemplate(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendAccountActivationReceiptEmail.ejs";

    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}

async function renderKycUpdateTemplate(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendKycUpdateEmail.ejs";
    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}

async function renderKycConfirmationTemplate(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendKycConfirmEmail.ejs";
    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}

// KYC render templaates
async function renderKycCorporateEmailTemplate(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendKycCorporateEmail.ejs";
    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}
async function renderIndividualEmailTemplate(data) {
  return new Promise((resolve, reject) => {
    const templatePath = process.cwd() + "/src/emailers/sendKycIndividualEmail.ejs";
    ejs.renderFile(templatePath, data, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
}
