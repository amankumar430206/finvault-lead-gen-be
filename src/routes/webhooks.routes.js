import { Router } from "express";
import Controller from "../controllers/webhook.controller.js";
import { VerifyToken } from "../middlewares/verifyToken.js";

const router = Router();

router.post("/webhook/cc", Controller.manageStatus);

export { router as WebhookRouter };
