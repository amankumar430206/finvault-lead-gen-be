import { Router } from "express";
import { AuthRouter } from "./auth.routes.js";
import { InitRoute } from "./init.routes.js";
import { NotFoundRoute } from "./notfound.routes.js";
import { TransactionRouter } from "./transactions.routes.js";
import { UserRouter } from "./user.routes.js";
import { KycRouter } from "./kyc.routes.js";

import { BASE_URL } from "../const.js";
import { errorHandler } from "../middlewares/error-handler.js";
const router = Router();

router.use(InitRoute);
router.use(BASE_URL, UserRouter);
router.use(BASE_URL, KycRouter);
router.use(BASE_URL, AuthRouter);
router.use(BASE_URL, TransactionRouter);

// not  found route
router.use(NotFoundRoute);

// Error Handler Route
router.use(errorHandler);

export { router as routes };
