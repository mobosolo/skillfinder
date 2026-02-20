# SkillFinder

Application de recrutement avec:
- Frontend React + Vite
- Backend Node.js + Express
- PostgreSQL
- Analyse CV PDF/DOCX via Gemini
- Gestion d'abonnements (mode mock/stripe)

## Prérequis

- Node.js 18+
- npm 9+
- PostgreSQL (local ou distant)

## 1) Cloner le projet

```bash
git clone <URL_DU_REPO>
cd sf
```

## 2) Installer les dépendances

Frontend:
```bash
npm install
```

Backend:
```bash
cd backend
npm install
cd ..
```

## 3) Configurer les variables d'environnement

### Backend (`sf/backend/.env`)

Créer/adapter `backend/.env`:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/recruitment_db
JWT_SECRET=change_me_in_production
GEMINI_API_KEY=your_gemini_api_key

# Paiement
PAYMENTS_MODE=mock
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PUBLIC_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
FRONTEND_URL=http://localhost:5173

# Admin
ADMIN_EMAIL=admin@domaine.com
```

### Frontend (`sf/.env`)

```env
VITE_API_URL=http://localhost:3001
VITE_STRIPE_PUBLIC_KEY=pk_test_xxx
```

## 4) Préparer PostgreSQL

Créer la base:

```sql
CREATE DATABASE recruitment_db;
```

Au démarrage du backend, les tables sont créées automatiquement et les plans sont seedés.

## 5) Lancer le projet

Terminal 1 (backend):
```bash
cd backend
node server.js
```

Terminal 2 (frontend):
```bash
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:3001`

## 6) Vérifications rapides

- Inscription/connexion
- Création de poste
- Upload CV (`.pdf` / `.docx`)
- Analyse candidats
- Changement de plan abonnement
- Historique de facturation (alimenté par backend)

## Déploiement GitHub (push)

Depuis `sf/`:

```bash
git add .
git commit -m "docs: add full setup and run guide"
git push origin <branch>
```

## Notes sécurité

- Ne committe jamais les vrais secrets (`.env`).
- Révoque/remplace toute clé API exposée.
