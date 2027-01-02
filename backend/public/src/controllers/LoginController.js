const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/LoginModel");
const { hashPassword, verifyPassword } = require("../utils/Auth");
const { getGoogleUser } = require("../utils/GoogleAuth");
const { authenticateToken, secretKey } = require("../utils/MiddlewareAuth");

// Only text is accepted, so a database query can't be sent instead of an email.
const isText = (value) => typeof value === "string" && value.trim() !== "";

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User authentication and registration
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: secret123
 *     responses:
 *       200:
 *         description: User successfully created
 *       400:
 *         description: Email or password is missing
 *       409:
 *         description: Email already in use
 *       500:
 *         description: Server error
 */
router.post("/register", async (req, res) => {
  const { email, password } = req.body || {};

  if (!isText(email) || !isText(password))
    return res.status(400).json({ message: "Email and password are required" });

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(409).json({ message: "Email already exists" });

    const hashedPassword = hashPassword(password);

    const user = new User({
      email,
      password: hashedPassword,
    });

    await user.save();
    res.json({ message: "User created successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: User login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successful login, returns JWT token
 *       400:
 *         description: Email or password is missing
 *       401:
 *         description: Email or password is incorrect
 *       500:
 *         description: Server error
 */
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!isText(email) || !isText(password))
    return res.status(400).json({ message: "Email and password are required" });

  try {
    const user = await User.findOne({ email });

    // Accounts made with Google have no password.
    if (!user || !user.password || !verifyPassword(user.password, password))
      return res
        .status(401)
        .json({ message: "Email or password is incorrect" });

    const payload = { id: user._id, email: user.email, isAdmin: user.isAdmin };
    const token = jwt.sign(payload, secretKey, { expiresIn: "1h" });
    res.json({
      token,
      userId: user._id,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /auth/is-admin:
 *   get:
 *     summary: Check if the current user is an admin
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Returns if the user is admin
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 isAdmin:
 *                   type: boolean
 *                   example: true
 *       401:
 *         description: No token provided
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get("/is-admin", authenticateToken, async (req, res) => {
  try {
    const user = await User.findOne({ email: req.user.email });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ isAdmin: user.isAdmin });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /auth/google-login:
 *   post:
 *     summary: Login or register user with Google OAuth
 *     tags: [Auth]
 *     requestBody:
 *       description: Access token from Google OAuth
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - accessToken
 *             properties:
 *               accessToken:
 *                 type: string
 *     responses:
 *       400:
 *         description: Access token is missing
 *       401:
 *         description: Google did not confirm the user
 *       200:
 *         description: Successful login, returns JWT token and user info
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   description: JWT token for authenticated session
 *                 user:
 *                   type: object
 *                   properties:
 *                     email:
 *                       type: string
 *                     name:
 *                       type: string
 *       500:
 *         description: Server error
 */
router.post("/google-login", async (req, res) => {
  const { accessToken } = req.body || {};

  if (!isText(accessToken))
    return res.status(400).json({ error: "Google access token is required" });

  if (!process.env.GOOGLE_CLIENT_ID)
    return res
      .status(500)
      .json({ error: "GOOGLE_CLIENT_ID is missing. Add it to backend/.env" });

  let googleUser;
  try {
    googleUser = await getGoogleUser(accessToken);
  } catch (err) {
    console.error("Google login refused:", err.message);
    return res.status(401).json({ error: "Google did not confirm this user" });
  }

  const { email, name } = googleUser;

  try {
    let user = await User.findOne({ email });

    if (!user) {
      user = new User({
        email,
        name,
        isGoogleUser: true,
        password: null,
      });
      await user.save();
    }

    const payload = { id: user._id, email: user.email, isAdmin: user.isAdmin };
    const token = jwt.sign(payload, secretKey, { expiresIn: "1h" });

    res.json({
      token,
      userId: user._id,
      user: {
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
