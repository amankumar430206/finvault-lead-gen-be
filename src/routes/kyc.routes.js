import { Router } from "express";
import Controller from "../controllers/kyc.controller.js";
import { rateLimiter } from "../middlewares/rateLimiter.js";

const limiter = (limit = 3) =>
  rateLimiter({
    max: limit,
  });

const router = Router();
router.post("/kyc/passport/verify", limiter(5), Controller.passport);
router.put("/kyc/passport/confirm", limiter(5), Controller.confirmPassport);
router.post("/kyc/pan/verify", limiter(5), Controller.pan);
router.put("/kyc/pan/confirm", limiter(5), Controller.confirmPassport);

export { router as KycRouter };
