const express = require("express");
const { getPool } = require("../database");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

router.use(authMiddleware, adminMiddleware);

router.get("/overview", async (req, res) => {
  try {
    const pool = getPool();

    const totalUsersResult = await pool.query(
      "SELECT COUNT(*)::int AS count FROM users"
    );
    const totalCandidatesResult = await pool.query(
      "SELECT COUNT(*)::int AS count FROM candidates"
    );
    const revenueResult = await pool.query(
      `SELECT COALESCE(SUM(p.price), 0)::int AS revenue
       FROM users u
       JOIN plans p ON u.plan_id = p.id
       WHERE u.subscription_status = 'active'`
    );

    const activeUsersResult = await pool.query(
      `SELECT COUNT(DISTINCT user_id)::int AS count
       FROM jobs
       WHERE created_at >= NOW() - INTERVAL '30 days'`
    );

    const totalUsers = totalUsersResult.rows[0].count;
    const totalCandidates = totalCandidatesResult.rows[0].count;
    const revenue = revenueResult.rows[0].revenue;
    const activeUsers = activeUsersResult.rows[0].count;
    const activityRate =
      totalUsers === 0 ? 0 : Math.round((activeUsers / totalUsers) * 1000) / 10;

    const monthlyResult = await pool.query(
      `
      WITH months AS (
        SELECT date_trunc('month', NOW()) - INTERVAL '5 months' + (INTERVAL '1 month' * generate_series(0,5)) AS month
      )
      SELECT 
        to_char(m.month, 'YYYY-MM') AS month,
        COALESCE((
          SELECT COUNT(*) FROM users u WHERE date_trunc('month', u.created_at) = m.month
        ), 0)::int AS users,
        COALESCE((
          SELECT COUNT(*) FROM candidates c WHERE date_trunc('month', c.created_at) = m.month
        ), 0)::int AS cvs,
        COALESCE((
          SELECT SUM(p.price) FROM users u JOIN plans p ON u.plan_id = p.id
          WHERE date_trunc('month', u.created_at) = m.month
        ), 0)::int AS revenue
      FROM months m
      ORDER BY m.month
      `
    );

    const plansResult = await pool.query(
      `
      SELECT p.name, COUNT(u.id)::int AS value
      FROM plans p
      LEFT JOIN users u ON u.plan_id = p.id
      GROUP BY p.name
      ORDER BY p.name
      `
    );

    const activityResult = await pool.query(
      `
      SELECT * FROM (
        SELECT 
          ('upload-' || c.id) AS id,
          u.company_name AS user,
          'Upload de CV' AS action,
          'upload' AS type,
          c.created_at AS time
        FROM candidates c
        JOIN jobs j ON c.job_id = j.id
        JOIN users u ON j.user_id = u.id
        UNION ALL
        SELECT 
          ('job-' || j.id) AS id,
          u.company_name AS user,
          'Nouveau poste cree' AS action,
          'job' AS type,
          j.created_at AS time
        FROM jobs j
        JOIN users u ON j.user_id = u.id
        UNION ALL
        SELECT 
          ('team-' || t.id) AS id,
          u.company_name AS user,
          'Ajout membre equipe' AS action,
          'team' AS type,
          t.date_added AS time
        FROM team_members t
        JOIN users u ON t.user_id = u.id
      ) combined
      ORDER BY time DESC
      LIMIT 5
      `
    );

    res.status(200).json({
      totals: {
        users: totalUsers,
        cvs: totalCandidates,
        revenue,
        activityRate,
      },
      monthly: monthlyResult.rows,
      planDistribution: plansResult.rows,
      recentActivity: activityResult.rows,
    });
  } catch (error) {
    console.error("Erreur admin overview:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
});

router.get("/users", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query(
      `
      SELECT 
        u.id,
        u.company_name,
        u.email,
        p.name AS plan,
        COALESCE(u.subscription_status, 'active') AS status,
        COALESCE(SUM(j.cv_received), 0)::int AS cv_analyzed,
        COALESCE(p.price, 0)::int AS revenue,
        MAX(GREATEST(j.created_at, u.created_at)) AS last_activity
      FROM users u
      LEFT JOIN plans p ON u.plan_id = p.id
      LEFT JOIN jobs j ON j.user_id = u.id
      GROUP BY u.id, p.name, p.price, u.subscription_status
      ORDER BY u.created_at DESC
      `
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Erreur admin users:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
});

router.put("/users/:id", async (req, res) => {
  const userId = Number(req.params.id);
  const { status, plan_name } = req.body;

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ message: "ID utilisateur invalide." });
  }

  if (!status && !plan_name) {
    return res
      .status(400)
      .json({ message: "Aucune modification fournie (status ou plan_name)." });
  }

  try {
    const pool = getPool();
    const currentUserResult = await pool.query(
      "SELECT id FROM users WHERE id = $1",
      [userId]
    );
    if (currentUserResult.rows.length === 0) {
      return res.status(404).json({ message: "Utilisateur non trouve." });
    }

    let planId = null;
    if (plan_name) {
      const normalizedPlanName = String(plan_name).trim();
      const planAliases =
        normalizedPlanName.toLowerCase() === "standard"
          ? ["Standard", "Free"]
          : normalizedPlanName.toLowerCase() === "free"
          ? ["Free", "Standard"]
          : [normalizedPlanName];

      const planResult = await pool.query(
        "SELECT id FROM plans WHERE LOWER(name) = ANY($1::text[]) LIMIT 1",
        [planAliases.map((name) => name.toLowerCase())]
      );
      if (planResult.rows.length === 0) {
        return res.status(404).json({ message: "Plan non trouve." });
      }
      planId = planResult.rows[0].id;
    }

    const fields = [];
    const values = [];
    let idx = 1;

    if (status) {
      fields.push(`subscription_status = $${idx++}`);
      values.push(status);
    }
    if (planId) {
      fields.push(`plan_id = $${idx++}`);
      values.push(planId);
    }

    values.push(userId);
    await pool.query(
      `UPDATE users SET ${fields.join(", ")} WHERE id = $${idx}`,
      values
    );

    res.status(200).json({ message: "Utilisateur mis a jour avec succes." });
  } catch (error) {
    console.error("Erreur admin update user:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
});

router.delete("/users/:id", async (req, res) => {
  const userId = Number(req.params.id);
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ message: "ID utilisateur invalide." });
  }

  if (userId === req.userId) {
    return res
      .status(400)
      .json({ message: "Suppression de votre propre compte admin interdite." });
  }

  try {
    const pool = getPool();
    const result = await pool.query("DELETE FROM users WHERE id = $1", [userId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Utilisateur non trouve." });
    }
    res.status(200).json({ message: "Utilisateur supprime avec succes." });
  } catch (error) {
    console.error("Erreur admin delete user:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
});

router.get("/logs", async (req, res) => {
  try {
    const pool = getPool();
    const limit = Math.min(parseInt(req.query.limit || "50", 10), 200);
    const result = await pool.query(
      `
      SELECT * FROM (
        SELECT 
          ('upload-' || c.id) AS id,
          u.email AS user,
          'Upload de CV' AS action,
          'upload' AS category,
          'success' AS severity,
          c.created_at AS timestamp,
          j.title AS details,
          NULL AS ip_address
        FROM candidates c
        JOIN jobs j ON c.job_id = j.id
        JOIN users u ON j.user_id = u.id
        UNION ALL
        SELECT 
          ('job-' || j.id) AS id,
          u.email AS user,
          'Nouveau poste cree' AS action,
          'settings' AS category,
          'info' AS severity,
          j.created_at AS timestamp,
          j.title AS details,
          NULL AS ip_address
        FROM jobs j
        JOIN users u ON j.user_id = u.id
        UNION ALL
        SELECT 
          ('team-' || t.id) AS id,
          u.email AS user,
          'Ajout membre equipe' AS action,
          'settings' AS category,
          'success' AS severity,
          t.date_added AS timestamp,
          t.email AS details,
          NULL AS ip_address
        FROM team_members t
        JOIN users u ON t.user_id = u.id
      ) combined
      ORDER BY timestamp DESC
      LIMIT $1
      `,
      [limit]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Erreur admin logs:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
});

module.exports = router;


