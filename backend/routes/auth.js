const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { getPool } = require("../database");

const router = express.Router();
const saltRounds = 10;
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";

// POST /api/auth/signup
router.post("/signup", async (req, res) => {
  const { email, password, company, sector, size } = req.body;

  if (!email || !password || !company) {
    return res.status(400).json({
      message: "Email, mot de passe et nom de l'entreprise sont requis.",
    });
  }

  const companyName = String(company).trim();
  const emailTrimmed = String(email).trim().toLowerCase();
  if (!companyName) {
    return res
      .status(400)
      .json({ message: "Le nom de l'entreprise est requis." });
  }

  if (String(password).length < 6) {
    return res.status(400).json({
      message: "Le mot de passe doit contenir au moins 6 caractères.",
    });
  }

  try {
    const pool = getPool();

    const existingUserResult = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [emailTrimmed]
    );
    if (existingUserResult.rows.length > 0) {
      return res.status(409).json({ message: "Cet email est déjà utilisé." });
    }

    const defaultPlanResult = await pool.query(
      `SELECT id, cv_limit, duration_days, name
       FROM plans
       WHERE LOWER(name) = ANY($1::text[])
       ORDER BY CASE WHEN LOWER(name) = 'free' THEN 0 ELSE 1 END
       LIMIT 1`,
      [["free", "standard"]]
    );

    let defaultPlan = defaultPlanResult.rows[0];
    if (!defaultPlan) {
      const fallbackPlanResult = await pool.query(
        `SELECT id, cv_limit, duration_days, name
         FROM plans
         ORDER BY price ASC, id ASC
         LIMIT 1`
      );
      defaultPlan = fallbackPlanResult.rows[0];
    }

    if (!defaultPlan) {
      return res.status(500).json({ message: "Aucun plan par defaut trouve." });
    }

    const now = new Date();
    now.setDate(now.getDate() + defaultPlan.duration_days);
    const subscriptionEndDate = now.toISOString();

    const password_hash = await bcrypt.hash(password, saltRounds);

    const sectorVal =
      sector != null && String(sector).trim() !== ""
        ? String(sector).trim()
        : null;
    const companySizeVal =
      size != null && String(size).trim() !== "" ? String(size).trim() : null;

    const insertResult = await pool.query(
      `INSERT INTO users (email, company_name, password_hash, plan_id, subscription_status, subscription_end_date, cv_quota_limit, cv_quota_used, sector, company_size)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id`,
      [
        emailTrimmed,
        companyName,
        password_hash,
        defaultPlan.id,
        "active",
        subscriptionEndDate,
        defaultPlan.cv_limit,
        0,
        sectorVal,
        companySizeVal,
      ]
    );

    const userId = insertResult.rows[0].id;

    res.status(201).json({
      message: "Utilisateur créé avec succès.",
      userId,
    });
  } catch (error) {
    console.error("Erreur lors de l'inscription:", error);
    res.status(500).json({
      message: "Erreur du serveur lors de la création de l'utilisateur.",
    });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Email et mot de passe sont requis." });
  }

  try {
    const pool = getPool();

    const userResult = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [String(email).trim().toLowerCase()]
    );
    if (userResult.rows.length === 0) {
      return res
        .status(401)
        .json({ message: "Email ou mot de passe incorrect." });
    }
    const user = userResult.rows[0];

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res
        .status(401)
        .json({ message: "Email ou mot de passe incorrect." });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "1h",
    });

    res.status(200).json({
      message: "Connexion réussie.",
      token,
      user: {
        id: user.id,
        email: user.email,
        company_name: user.company_name,
      },
    });
  } catch (error) {
    console.error("Erreur lors de la connexion:", error);
    res.status(500).json({
      message: "Erreur du serveur lors de la tentative de connexion.",
    });
  }
});

module.exports = router;

