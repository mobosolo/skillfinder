const express = require("express");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const { getPool } = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

async function applyMockSubscription(userId, planId) {
  const pool = getPool();
  const planResult = await pool.query(
    "SELECT id, name, price, cv_limit, duration_days FROM plans WHERE id = $1",
    [planId]
  );

  if (planResult.rows.length === 0) {
    return { notFound: true };
  }

  const selectedPlan = planResult.rows[0];
  const periodStart = new Date();
  const periodEnd = new Date(periodStart);
  periodEnd.setDate(periodEnd.getDate() + selectedPlan.duration_days);
  const newSubscriptionEndDate = periodEnd.toISOString();

  await pool.query(
    `UPDATE users
     SET plan_id = $1, subscription_status = $2, subscription_end_date = $3, cv_quota_limit = $4, cv_quota_used = 0
     WHERE id = $5`,
    [
      selectedPlan.id,
      "active",
      newSubscriptionEndDate,
      selectedPlan.cv_limit,
      userId,
    ]
  );

  const invoiceNumber = `INV-${Date.now()}-${userId}`;
  await pool.query(
    `INSERT INTO subscription_payments
      (user_id, plan_id, amount, currency, status, period_start, period_end, payment_mode, invoice_number)
     VALUES ($1, $2, $3, 'XOF', 'paid', $4, $5, 'mock', $6)`,
    [
      userId,
      selectedPlan.id,
      Math.round(Number(selectedPlan.price) || 0),
      periodStart.toISOString(),
      periodEnd.toISOString(),
      invoiceNumber,
    ]
  );

  return { plan: selectedPlan };
}

// GET /api/subscriptions/plans
router.get("/plans", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query(
      "SELECT id, name, description, price, cv_limit, duration_days FROM plans"
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Erreur lors de la recuperation des plans d'abonnement:", error);
    res.status(500).json({
      message: "Erreur du serveur lors de la recuperation des plans.",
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
        .json({ message: "Abonnement utilisateur non trouve." });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(
      "Erreur lors de la recuperation de l'abonnement actuel de l'utilisateur:",
      error
    );
    res.status(500).json({
      message: "Erreur du serveur lors de la recuperation de l'abonnement.",
    });
  }
});

// GET /api/subscriptions/history
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query(
      `SELECT sp.id,
              sp.amount,
              sp.currency,
              sp.status,
              sp.period_start,
              sp.period_end,
              sp.payment_mode,
              sp.invoice_number,
              sp.created_at,
              p.name AS plan_name
       FROM subscription_payments sp
       JOIN plans p ON p.id = sp.plan_id
       WHERE sp.user_id = $1
       ORDER BY sp.created_at DESC`,
      [req.userId]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Erreur lors de la recuperation de l'historique de paiements:", error);
    res.status(500).json({
      message: "Erreur du serveur lors de la recuperation de l'historique de paiements.",
    });
  }
});

// POST /api/subscriptions/create-checkout-session
// In mock mode, this endpoint applies a simulated subscription directly.
router.post("/create-checkout-session", authMiddleware, async (req, res) => {
  const { plan_id } = req.body;
  const userId = req.userId;

  if (!plan_id) {
    return res.status(400).json({ message: "L'ID du plan est requis." });
  }

  const useMockPayments = String(process.env.PAYMENTS_MODE || "mock") !== "stripe";

  try {
    if (useMockPayments) {
      const result = await applyMockSubscription(userId, plan_id);
      if (result.notFound) {
        return res.status(404).json({ message: "Plan non trouve." });
      }
      return res.status(200).json({
        mode: "mock",
        message: `Abonnement au plan "${result.plan.name}" reussi (simulation).`,
      });
    }

    const pool = getPool();
    const planResult = await pool.query(
      "SELECT id, name, description, price FROM plans WHERE id = $1",
      [plan_id]
    );

    if (planResult.rows.length === 0) {
      return res.status(404).json({ message: "Plan non trouve." });
    }

    const selectedPlan = planResult.rows[0];
    const unitAmount = Math.round(selectedPlan.price * 100);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "xof",
            product_data: {
              name: selectedPlan.name,
              description: selectedPlan.description,
            },
            unit_amount: unitAmount,
            recurring: {
              interval: "month",
            },
          },
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${process.env.FRONTEND_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/subscription/cancel`,
      metadata: {
        userId,
        planId: selectedPlan.id,
      },
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error("Erreur lors de la creation de la session Checkout:", error);
    res.status(500).json({
      message: "Erreur du serveur lors de la creation de la session Checkout.",
      error: error.message,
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
    const result = await applyMockSubscription(req.userId, plan_id);
    if (result.notFound) {
      return res.status(404).json({ message: "Plan non trouve." });
    }

    res.status(200).json({
      message: `Abonnement au plan "${result.plan.name}" reussi.`,
      plan: result.plan.name,
    });
  } catch (error) {
    console.error("Erreur lors de la simulation de l'abonnement:", error);
    res.status(500).json({
      message: "Erreur du serveur lors de la mise a jour de l'abonnement.",
    });
  }
});

module.exports = router;

