const express = require("express");
const { getPool } = require("../database");
const authMiddleware = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();
const pool = getPool();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});
const upload = multer({ storage: storage });

router.use(authMiddleware);

// GET /api/company/me - Get authenticated user's company information
router.get("/me", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, company_name, email, sector, company_size, logo_url FROM users WHERE id = $1",
      [req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Informations de l'entreprise non trouvées." });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Erreur lors de la récupération des informations de l'entreprise:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
});

// PUT /api/company/me - Update authenticated user's company information
router.put("/me", async (req, res) => {
  const { company_name, sector, company_size } = req.body;

  try {
    const result = await pool.query(
      "UPDATE users SET company_name = $1, sector = $2, company_size = $3 WHERE id = $4 RETURNING id, company_name, sector, company_size, logo_url",
      [company_name, sector, company_size, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Informations de l'entreprise non trouvées." });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Erreur lors de la mise à jour des informations de l'entreprise:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
});

// POST /api/company/logo - Upload a company logo
router.post("/logo", upload.single("logo"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Aucun fichier n'a été téléversé." });
  }

  const logoUrl = `/uploads/${req.file.filename}`;

  try {
    const result = await pool.query(
      "UPDATE users SET logo_url = $1 WHERE id = $2 RETURNING logo_url",
      [logoUrl, req.userId]
    );

    if (result.rows.length === 0) {
      // If user not found, delete the uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    res.status(200).json({ message: "Logo téléversé avec succès.", logo_url: logoUrl });
  } catch (error) {
    console.error("Erreur lors du téléversement du logo:", error);
    // Delete the uploaded file if DB update fails
    fs.unlinkSync(req.file.path);
    res.status(500).json({ message: "Erreur du serveur lors du téléversement du logo." });
  }
});

module.exports = router;
