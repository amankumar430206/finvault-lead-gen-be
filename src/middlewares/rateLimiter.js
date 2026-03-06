import rateLimit from "express-rate-limit";

// Define rate limiting middleware
export const rateLimiter = (options) =>
  rateLimit({
    windowMs: options.windowMs || 30 * 60 * 1000, // Default: 15 minutes
    max: options.max || 100, // Default: 100 requests per windowMs
    handler: (req, res, next) => {
      res.status(429).json({
        success: false,
        msg: options.message || "Too many requests, please try again later",
      });
    },
  });
