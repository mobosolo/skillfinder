const jwt = require("jsonwebtoken");

// Ensure this matches the secret in auth.js
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";

const authMiddleware = (req, res, next) => {
  // Get token from header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Aucun jeton fourni, autorisation refusée." });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId; // Attach user ID to the request object
    next(); // Pass to next middleware/route handler
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ message: "Jeton expiré, veuillez vous reconnecter." });
    }
    res
      .status(401)
      .json({ message: "Jeton non valide, autorisation refusée." });
  }
};

module.exports = authMiddleware;
