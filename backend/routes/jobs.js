const express = require("express");
const { getPool } = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

// GET /api/jobs
router.get("/", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query(
      "SELECT * FROM jobs WHERE user_id = $1 ORDER BY date_created DESC",
      [req.userId]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Erreur lors de la récupération des postes:", error);
    res
      .status(500)
      .json({
        message: "Erreur du serveur lors de la récupération des postes.",
      });
  }
});

// POST /api/jobs
router.post("/", async (req, res) => {
  const { title, description, required_skills, experience } = req.body;

  if (!title || !description || !required_skills || !experience) {
    return res.status(400).json({ message: "Tous les champs sont requis." });
  }

  try {
    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO jobs (user_id, title, description, required_skills, experience, date_created)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        req.userId,
        title,
        description,
        required_skills,
        experience,
        new Date().toISOString(),
      ]
    );
    res
      .status(201)
      .json({ message: "Poste créé avec succès.", jobId: result.rows[0].id });
  } catch (error) {
    console.error("Erreur lors de la création du poste:", error);
    res
      .status(500)
      .json({ message: "Erreur du serveur lors de la création du poste." });
  }
});

// GET /api/jobs/:id
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();
    const result = await pool.query(
      "SELECT * FROM jobs WHERE id = $1 AND user_id = $2",
      [id, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Poste non trouvé ou vous n'êtes pas autorisé à y accéder.",
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Erreur lors de la récupération du poste par ID:", error);
    res
      .status(500)
      .json({ message: "Erreur du serveur lors de la récupération du poste." });
  }
});

// PUT /api/jobs/:id
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, required_skills, experience, status } = req.body;

  if (!title || !description || !required_skills || !experience || !status) {
    return res
      .status(400)
      .json({ message: "Tous les champs sont requis pour la mise à jour." });
  }

  try {
    const pool = getPool();
    const result = await pool.query(
      `UPDATE jobs SET title = $1, description = $2, required_skills = $3, experience = $4, status = $5
       WHERE id = $6 AND user_id = $7`,
      [title, description, required_skills, experience, status, id, req.userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Poste non trouvé ou vous n'êtes pas autorisé à le modifier.",
      });
    }
    res.status(200).json({ message: "Poste mis à jour avec succès." });
  } catch (error) {
    console.error("Erreur lors de la mise à jour du poste:", error);
    res
      .status(500)
      .json({ message: "Erreur du serveur lors de la mise à jour du poste." });
  }
});

// DELETE /api/jobs/:id
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();
    const result = await pool.query(
      "DELETE FROM jobs WHERE id = $1 AND user_id = $2",
      [id, req.userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Poste non trouvé ou vous n'êtes pas autorisé à le supprimer.",
      });
    }
    res.status(200).json({ message: "Poste supprimé avec succès." });
  } catch (error) {
    console.error("Erreur lors de la suppression du poste:", error);
    res
      .status(500)
      .json({ message: "Erreur du serveur lors de la suppression du poste." });
  }
});

module.exports = router;
