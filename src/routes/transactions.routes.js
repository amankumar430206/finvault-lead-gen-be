import { Router } from "express";
import Controller from "../controllers/transactions.controller.js";
import { VerifyToken } from "../middlewares/verifyToken.js";

const router = Router();

router.post("/transactions", Controller.list);
router.post("/transaction/create", Controller.create);
router.post("/transactions/update/status", Controller.updateStatus);
router.delete("/transaction/:id/cancel", Controller.cancel);

export { router as TransactionRouter };
