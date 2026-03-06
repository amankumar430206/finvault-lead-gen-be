import { Router } from "express";
import UserC from "../controllers/auth.controller.js";
import { rateLimiter } from "../middlewares/rateLimiter.js";

const limiter = (limit = 3) =>
  rateLimiter({
    max: limit,
  });

const router = Router();

router.post("/auth/login", UserC.userLogin);
router.post("/auth/login", UserC.userLogin);

router.post("/auth/reset-password", limiter(), UserC.resetPassword);
router.post("/auth/verify-otp", limiter(3), UserC.verifyOTP);

export { router as AuthRouter };
