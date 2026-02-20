const { getPool } = require("../database");

const adminMiddleware = async (req, res, next) => {
  try {
    const pool = getPool();
    const result = await pool.query("SELECT email FROM users WHERE id = $1", [
      req.userId,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    const email = String(result.rows[0].email || "").toLowerCase();
    const adminEmail = String(process.env.ADMIN_EMAIL || "").toLowerCase();
    const isAdmin =
      (adminEmail && email === adminEmail) || email.includes("admin");

    if (!isAdmin) {
      return res
        .status(403)
        .json({ message: "Accès admin refusé." });
    }

    next();
  } catch (error) {
    console.error("Erreur adminMiddleware:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
};

module.exports = adminMiddleware;
