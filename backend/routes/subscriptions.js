const express = require("express");
const { getPool } = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/subscriptions/plans
router.get("/plans", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query(
      "SELECT id, name, description, price, cv_limit, duration_days FROM plans"
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des plans d'abonnement:",
      error
    );
    res.status(500).json({
      message: "Erreur du serveur lors de la récupération des plans.",
    });
  }
});

// GET /api/subscriptions/current
router.get("/current", authMiddleware, async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query(
      `SELECT u.subscription_status, u.subscription_end_date, u.cv_quota_limit, u.cv_quota_used,
              p.id as plan_id, p.name as plan_name, p.description as plan_description, p.price, p.cv_limit as plan_cv_limit
       FROM users u
       JOIN plans p ON u.plan_id = p.id
       WHERE u.id = $1`,
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Abonnement utilisateur non trouvé." });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(
      "Erreur lors de la récupération de l'abonnement actuel de l'utilisateur:",
      error
    );
    res.status(500).json({
      message: "Erreur du serveur lors de la récupération de l'abonnement.",
    });
  }
});

// POST /api/subscriptions/subscribe-mock
router.post("/subscribe-mock", authMiddleware, async (req, res) => {
  const { plan_id } = req.body;

  if (!plan_id) {
    return res.status(400).json({ message: "L'ID du plan est requis." });
  }

  try {
    const pool = getPool();

    const planResult = await pool.query(
      "SELECT id, name, cv_limit, duration_days FROM plans WHERE id = $1",
      [plan_id]
    );
    if (planResult.rows.length === 0) {
      return res.status(404).json({ message: "Plan non trouvé." });
    }
    const selectedPlan = planResult.rows[0];

    const now = new Date();
    now.setDate(now.getDate() + selectedPlan.duration_days);
    const newSubscriptionEndDate = now.toISOString();

    await pool.query(
      `UPDATE users
       SET plan_id = $1, subscription_status = $2, subscription_end_date = $3, cv_quota_limit = $4, cv_quota_used = 0
       WHERE id = $5`,
      [
        selectedPlan.id,
        "active",
        newSubscriptionEndDate,
        selectedPlan.cv_limit,
        req.userId,
      ]
    );

    res.status(200).json({
      message: `Abonnement au plan "${selectedPlan.name}" réussi.`,
      plan: selectedPlan.name,
    });
  } catch (error) {
    console.error("Erreur lors de la simulation de l'abonnement:", error);
    res.status(500).json({
      message: "Erreur du serveur lors de la mise à jour de l'abonnement.",
    });
  }
});

module.exports = router;
