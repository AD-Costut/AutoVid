const jwt = require("jsonwebtoken");
const secretKey = process.env.JWT_SECRET;

// Without a private secret, anyone could make their own login tokens.
if (!secretKey) {
  throw new Error("JWT_SECRET is missing. Add it to backend/.env");
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "No token provided" });

  jwt.verify(token, secretKey, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
}

module.exports = { authenticateToken, secretKey };
