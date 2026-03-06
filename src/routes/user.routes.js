import { Router } from "express";
import Controller from "../controllers/users.controller.js";
import { upload } from "../middlewares/fileUpload.js";
import { VerifyToken } from "../middlewares/verifyToken.js";

const router = Router();

// registrations
router.post("/users/create/admin", Controller.createAdmin);
router.post("/users/create/student", Controller.createStudent);

router.post("/users", Controller.list);
router.get("/users/:id", Controller.getById);

router.post("/users/signup", upload.fields([{ name: "incCertificate" }]), Controller.signup);
router.post("/users/update/status", VerifyToken, Controller.updateStatus);

// created for client kyc approval
router.put(
  "/users/update/kyc",
  upload.fields([
    { name: "incCertificate" },
    { name: "kycDocument" },
    { name: "ownershipStructure" },
    { name: "articleAssociation" },
    { name: "ammendment" },
    { name: "directorRegister" },
    { name: "sharehodlerRegister" },
    { name: "prodductsAndServices" },
    { name: "otherDoc" },
  ]),
  Controller.UpdateUserDetailKYC,
);

export { router as UserRouter };
