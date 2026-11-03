import express from "express";
import { validate } from "../../middleware/validate.middleware.js";
import { loginUserSchema, userRegisterSchema } from "./auth.schema.js";
import {
  getLoggedInUserController,
  loginUserController,
  registerUserController,
} from "./auth.controller.js";
import { authMiddleware } from "../../middleware/authentication.middleware.js";
import { loginRateLimitter } from "../../middleware/rate-limit/login-rate-limit.middleware.js";
import { loginSlidingWindowRateLimitter } from "../../middleware/rate-limit/login-sliding-window-rate-limit.middleware.js";
const router = express.Router();

router
  .route("/register")
  .post(validate(userRegisterSchema, "body"), registerUserController);

router
  .route("/login")
  .post(
    loginSlidingWindowRateLimitter,
    validate(loginUserSchema, "body"),
    loginUserController,
  );

router.route("/me").get(authMiddleware, getLoggedInUserController);

export default router;
