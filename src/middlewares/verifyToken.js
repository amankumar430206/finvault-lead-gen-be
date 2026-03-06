export const VerifyToken = (req, res, next) => {
  try {
    // === UPDATED: Support standard Bearer token ===
    const authHeader = req.headers.authorization || req.headers.Authorization;
    let token = null;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7).trim();
    }

    const IP = requestIp.getClientIp(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access: No Bearer token provided",
      });
    }

    verify(token, process.env.AUTH_SECRET_KEY, (err, decoded) => {
      if (err) {
        return res.status(401).json({
          success: false,
          message: "Invalid or expired token",
          error: err.message,
        });
      }

      // === Rest of your existing code (grace period + IP check) remains unchanged ===
      const tokenIssuedAt = decoded.iat * 1000;
      const now = Date.now();
      const gracePeriod = 5 * 60 * 1000;

      const withinGrace = now - tokenIssuedAt <= gracePeriod;
      const ipMatches = decoded.ip === IP;

      if (!ipMatches && !withinGrace) {
        return res.status(403).json({
          success: false,
          message: "Invalid token, IP address mismatch",
        });
      }

      req.decoded = decoded;
      next();
    });
  } catch (error) {
    console.error("Token verification error:", error); // Better than console.log("error")
    return res.status(500).json({
      success: false,
      message: "Token verification failed",
      error: error.message,
    });
  }
};
