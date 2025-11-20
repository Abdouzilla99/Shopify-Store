const jwt = require("jsonwebtoken");
const UserModel = require("../db/models/user.model");

const ensureAuthenticated = async (req, res, next) => {
  const auth = req.headers["authorization"].split(" ")[1];
  if (!auth) {
    return res.status(403).json({ message: "Unauthorized, JWT is required." });
  }

  try {
    const decoded = jwt.verify(auth, process.env.JWT_ENCRYPT);
    
    if (decoded.userType === "guest" && decoded.documentId) {
      req.guestSession = {
        documentId: decoded.documentId,
        userType: "guest",
      };
      return next();
    }
    
    if (decoded.type === 'refresh') {
      return res
        .status(401)
        .json({ message: "Invalid token type. Access token required." });
    }
    
    const user = await UserModel.findById(decoded.id);
    if (!user)
      return res
        .status(404)
        .json({ message: "User not found", success: false });
        
    if (user.isBlocked) {
      return res
        .status(403)
        .json({ message: "Your account is blocked. Please contact support.", success: false });
    }

    if (decoded.type === 'access' && decoded.sessionId) {
      if (decoded.sessionId !== user.currentSessionId) {
        return res
          .status(401)
          .json({ message: "Session expired. Please login again.", success: false });
      }
    }
        
    req.user = user;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ message: "Unauthorized, JWT is wrong or expired." });
  }
};

module.exports = ensureAuthenticated;
