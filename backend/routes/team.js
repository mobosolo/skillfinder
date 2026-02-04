const express = require("express");
const { getPool } = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const pool = getPool();

router.use(authMiddleware);

// GET /api/team
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM team_members WHERE user_id = $1 ORDER BY date_added DESC",
      [req.userId]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Erreur lors de la récupération de l'équipe:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
});

// POST /api/team
router.post("/", async (req, res) => {
  const { name, email, role } = req.body;

  if (!name || !email || !role) {
    return res.status(400).json({ message: "Tous les champs sont requis." });
  }

  try {
    const result = await pool.query(
      "INSERT INTO team_members (user_id, name, email, role) VALUES ($1, $2, $3, $4) RETURNING *",
      [req.userId, name, email, role]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') { // Unique violation
      return res.status(409).json({ message: "Cet email est déjà utilisé." });
    }
    console.error("Erreur lors de l'ajout du membre:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
});

// PUT /api/team/:id
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!role) {
    return res.status(400).json({ message: "Le rôle est requis." });
  }

  try {
    const result = await pool.query(
      "UPDATE team_members SET role = $1 WHERE id = $2 AND user_id = $3 RETURNING *",
      [role, id, req.userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Membre non trouvé." });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Erreur lors de la mise à jour du membre:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
});

// DELETE /api/team/:id
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "DELETE FROM team_members WHERE id = $1 AND user_id = $2",
      [id, req.userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Membre non trouvé." });
    }
    res.status(200).json({ message: "Membre supprimé avec succès." });
  } catch (error) {
    console.error("Erreur lors de la suppression du membre:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
});

module.exports = router;
