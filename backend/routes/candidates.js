const express = require("express");
const { getPool } = require("../database");
const authMiddleware = require("../middleware/authMiddleware");
const fetch = require("node-fetch").default;
const multer = require("multer");
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");

const router = express.Router();
const pool = getPool();

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.error(
    "GEMINI_API_KEY n'est pas définie dans les variables d'environnement."
  );
}

router.use(authMiddleware);

const PDF_MIME_TYPES = new Set([
  "application/pdf",
  "application/x-pdf",
  "text/pdf",
]);

const DOCX_MIME_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

function isPdfFile(file) {
  return (
    PDF_MIME_TYPES.has(file.mimetype) || /\.pdf$/i.test(file.originalname || "")
  );
}

function isDocxFile(file) {
  return (
    DOCX_MIME_TYPES.has(file.mimetype) ||
    /\.docx$/i.test(file.originalname || "")
  );
}

async function extractTextFromFile(file) {
  if (isPdfFile(file)) {
    const parser = new PDFParse({ data: file.buffer });
    try {
      const result = await parser.getText();
      return result.text || "";
    } finally {
      await parser.destroy();
    }
  } else if (isDocxFile(file)) {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return result.value;
  } else {
    throw new Error("Type de fichier non supporté pour l'extraction de texte.");
  }
}

function extractEmail(text) {
  const emailRegex = /[\w.-]+@([\w-]+\.)+[\w-]{2,}/;
  const match = text.match(emailRegex);
  return match ? match[0] : null;
}

function extractPhone(text) {
  const phoneRegex = /(?:(?:"+|00)33|0)[ -]*[1-9](?:[ -]*\d{2}){4}/;
  const match = text.match(phoneRegex);
  return match ? match[0].replace(/[ .-]/g, "") : null;
}

function extractLocation(text) {
  const locationRegex =
    /(Paris|Lyon|Marseille|Toulouse|Nice|Nantes|Strasbourg|Montpellier|Bordeaux|Lille|France|Belgique|Suisse|Canada)\b/i;
  const match = text.match(locationRegex);
  return match ? match[0] : null;
}

function normalizeOptionalString(value) {
  if (value == null) return null;
  const text = String(value).trim();
  if (!text) return null;
  if (["n/a", "na", "none", "null", "inconnu", "unknown"].includes(text.toLowerCase())) {
    return null;
  }
  return text;
}

router.get("/", async (req, res) => {
  const { jobId } = req.query;

  if (!jobId) {
    return res.status(400).json({ message: "L'ID du poste est requis." });
  }

  const client = await pool.connect();
  try {
    const jobResult = await client.query(
      "SELECT id FROM jobs WHERE id = $1 AND user_id = $2",
      [jobId, req.userId]
    );
    if (jobResult.rows.length === 0) {
      return res
        .status(404)
        .json({
          message:
            "Poste non trouvé ou vous n'êtes pas autorisé à y accéder.",
        });
    }

    const candidatesResult = await client.query(
      "SELECT * FROM candidates WHERE job_id = $1 ORDER BY score DESC",
      [jobId]
    );
    res.status(200).json(candidatesResult.rows);
  } catch (error) {
    console.error("Erreur lors de la récupération des candidats:", error);
    res
      .status(500)
      .json({ message: "Erreur du serveur lors de la récupération des candidats." });
  } finally {
    client.release();
  }
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const client = await pool.connect();
  try {
    const candidateResult = await client.query(
      "SELECT c.*, c.email, c.phone, c.location FROM candidates c JOIN jobs j ON c.job_id = j.id WHERE c.id = $1 AND j.user_id = $2",
      [id, req.userId]
    );

    if (candidateResult.rows.length === 0) {
      return res
        .status(404)
        .json({
          message:
            "Candidat non trouvé ou vous n'êtes pas autorisé à y accéder.",
        });
    }
    res.status(200).json(candidateResult.rows[0]);
  } catch (error) {
    console.error("Erreur lors de la récupération du candidat par ID:", error);
    res
      .status(500)
      .json({ message: "Erreur du serveur lors de la récupération du candidat." });
  } finally {
    client.release();
  }
});

router.post("/", upload.array("cvFiles"), async (req, res) => {
  const jobId = req.body.jobId;
  const files = req.files;

  if (!jobId || !files || files.length === 0) {
    return res
      .status(400)
      .json({ message: "L'ID du poste et au moins un fichier CV sont requis." });
  }

  const unsupportedFiles = files.filter(
    (file) => !isPdfFile(file) && !isDocxFile(file)
  );
  if (unsupportedFiles.length > 0) {
    return res.status(400).json({
      message: `Formats non supportes: ${unsupportedFiles
        .map((f) => f.originalname)
        .join(", ")}. Formats acceptes: PDF, DOCX.`,
    });
  }

  if (!GEMINI_API_KEY) {
    return res
      .status(500)
      .json({
        message: "La clé GEMINI_API_KEY n'est pas configurée sur le serveur.",
      });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const jobResult = await client.query(
      "SELECT id, description FROM jobs WHERE id = $1 AND user_id = $2",
      [jobId, req.userId]
    );
    if (jobResult.rows.length === 0) {
      return res
        .status(404)
        .json({
          message:
            "Poste non trouvé ou vous n'êtes pas autorisé à y accéder.",
        });
    }
    const jobDescription = jobResult.rows[0].description;

    const userResult = await client.query(
      "SELECT cv_quota_limit, cv_quota_used FROM users WHERE id = $1",
      [req.userId]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }
    const user = userResult.rows[0];
    const hasUnlimitedCvQuota = user.cv_quota_limit === -1;
    if (!hasUnlimitedCvQuota && user.cv_quota_used + files.length > user.cv_quota_limit) {
      return res
        .status(403)
        .json({
          message: `Limite de CV atteinte. Votre plan autorise ${user.cv_quota_limit} CV par mois. Veuillez mettre à jour votre abonnement.`, 
        });
    }

    const insertedCandidateIds = [];
    let processedCandidateCount = 0;

    for (const file of files) {
      let cvText = "";
      let name = file.originalname.replace(/\.(pdf|docx)$/i, "");
      let email = null;
      let phone = null;
      let location = null;

      try {
        cvText = await extractTextFromFile(file);
        if (!cvText.trim()) {
          console.warn(
            `Extraction de texte vide ou échouée pour le fichier: ${file.originalname}`
          );
          cvText = `Contenu vide ou inextractible pour le CV: ${file.originalname}`;
        } else {
          email = extractEmail(cvText);
          phone = extractPhone(cvText);
          location = extractLocation(cvText);
        }
      } catch (extractionError) {
        console.error(
          `Erreur lors de l'extraction de texte du fichier ${file.originalname}:`,
          extractionError
        );
        cvText = `Erreur d'extraction de texte pour le CV: ${file.originalname}. ${extractionError.message}`;
      }

      let score = 0;
      let summary = "Impossible d'analyser le CV.";

      try {
        const geminiResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `En tant qu'expert en recrutement, veuillez évaluer le CV suivant par rapport à la description de poste fournie.
                    CV: ${cvText}
                    Description de poste: ${jobDescription}
                    Fournissez:
                    - un score de pertinence (0-100, entier)
                    - un bref résumé de 3 à 5 phrases mettant en évidence les points forts et l'adéquation du candidat avec le poste, ainsi que les éventuelles lacunes
                    - email, phone et location extraits du CV (ou null si absent)
                    La réponse doit être UNIQUEMENT un objet JSON, sans aucun Markdown (par exemple, 
                    JSON attendu: {"score": <number>, "summary": "<string>", "email": "<string|null>", "phone": "<string|null>", "location": "<string|null>"})`,
                    },
                  ],
                },
              ],
            }),
          }
        );

        const geminiResult = await geminiResponse.json();
        const responseText =
          geminiResult?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (responseText) {
          const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
          let rawJson = responseText;
          if (jsonMatch && jsonMatch[1]) {
            rawJson = jsonMatch[1];
          }

          try {
            const parsedGemini = JSON.parse(rawJson);
            score = Number(parsedGemini.score) || 0;
            summary = parsedGemini.summary || "Résumé non fourni par l'IA.";
            score = Math.max(0, Math.min(100, score));

            const geminiEmail = normalizeOptionalString(parsedGemini.email);
            const geminiPhone = normalizeOptionalString(parsedGemini.phone);
            const geminiLocation = normalizeOptionalString(parsedGemini.location);

            if (!email && geminiEmail) email = geminiEmail;
            if (!phone && geminiPhone) phone = geminiPhone;
            if (!location && geminiLocation) location = geminiLocation;
          } catch (jsonParseError) {
            console.error(
              "Erreur d'analyse de la réponse Gemini JSON:",
              jsonParseError,
              "Réponse brute:",
              responseText
            );
            summary =
              "Erreur d'analyse de la réponse IA. " +
              responseText.substring(0, Math.min(responseText.length, 100)) +
              "...";
          }
        } else {
          console.warn("Réponse Gemini vide ou inattendue:", geminiResult);
          summary = "Réponse Gemini vide ou mal formatée.";
        }
      } catch (geminiError) {
        console.error("Erreur lors de l'appel à l'API Gemini:", geminiError);
        summary = "Échec de l'appel à l'API Gemini.";
      }

      const result = await client.query(
        "INSERT INTO candidates (job_id, name, score, status, summary, email, phone, location) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id",
        [jobId, name, score, "new", summary, email, phone, location]
      );
      insertedCandidateIds.push(result.rows[0].id);
      processedCandidateCount++;
    }

    await client.query(
      "UPDATE jobs SET cv_received = cv_received + $1 WHERE id = $2",
      [processedCandidateCount, jobId]
    );

    await client.query(
      "UPDATE users SET cv_quota_used = cv_quota_used + $1 WHERE id = $2",
      [processedCandidateCount, req.userId]
    );

    await client.query("COMMIT");

    res.status(201).json({
      message: `${insertedCandidateIds.length} candidat(s) ajouté(s) avec succès et analysé(s) par Gemini.`, 
      insertedCandidateIds,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Erreur lors de l'ajout des candidats:", error);
    res
      .status(500)
      .json({ message: "Erreur du serveur lors de l'ajout des candidats." });
  } finally {
    client.release();
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { status: newStatus } = req.body;

  if (!newStatus) {
    return res
      .status(400)
      .json({ message: "Le statut du candidat est requis pour la mise à jour." });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Get current candidate status and job_id
    const candidateResult = await client.query(
      "SELECT c.status, c.job_id FROM candidates c JOIN jobs j ON c.job_id = j.id WHERE c.id = $1 AND j.user_id = $2",
      [id, req.userId]
    );

    if (candidateResult.rows.length === 0) {
      return res.status(404).json({
        message: "Candidat non trouvé ou vous n'êtes pas autorisé à le modifier.",
      });
    }

    const { status: oldStatus, job_id } = candidateResult.rows[0];

    // Update candidate status
    const updateResult = await client.query(
      "UPDATE candidates SET status = $1 WHERE id = $2",
      [newStatus, id]
    );

    if (updateResult.rowCount === 0) {
      throw new Error("La mise à jour du statut du candidat a échoué.");
    }

    // Update shortlisted count on the job
    if (oldStatus !== "shortlisted" && newStatus === "shortlisted") {
      await client.query(
        "UPDATE jobs SET shortlisted = shortlisted + 1 WHERE id = $1",
        [job_id]
      );
    } else if (oldStatus === "shortlisted" && newStatus !== "shortlisted") {
      await client.query(
        "UPDATE jobs SET shortlisted = shortlisted - 1 WHERE id = $1",
        [job_id]
      );
    }

    await client.query("COMMIT");
    res.status(200).json({ message: "Candidat mis à jour avec succès." });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Erreur lors de la mise à jour du candidat:", error);
    res
      .status(500)
      .json({ message: "Erreur du serveur lors de la mise à jour du candidat." });
  } finally {
    client.release();
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const candidateCheckResult = await client.query(
      "SELECT c.id, c.job_id, c.status FROM candidates c JOIN jobs j ON c.job_id = j.id WHERE c.id = $1 AND j.user_id = $2",
      [id, req.userId]
    );
    if (candidateCheckResult.rows.length === 0) {
      return res
        .status(404)
        .json({
          message:
            "Candidat non trouvé ou vous n'êtes pas autorisé à le supprimer.",
        });
    }
    const { job_id, status } = candidateCheckResult.rows[0];

    // Decrement cv_received count for the job
    await client.query(
      "UPDATE jobs SET cv_received = cv_received - 1 WHERE id = $1",
      [job_id]
    );

    // Decrement shortlisted count if the candidate was shortlisted
    if (status === "shortlisted") {
      await client.query(
        "UPDATE jobs SET shortlisted = shortlisted - 1 WHERE id = $1",
        [job_id]
      );
    }

    const result = await client.query("DELETE FROM candidates WHERE id = $1", [
      id,
    ]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Candidat non trouvé." });
    }

    await client.query("COMMIT");
    res.status(200).json({ message: "Candidat supprimé avec succès." });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Erreur lors de la suppression du candidat:", error);
    res
      .status(500)
      .json({ message: "Erreur du serveur lors de la suppression du candidat." });
  } finally {
    client.release();
  }
});

module.exports = router;

