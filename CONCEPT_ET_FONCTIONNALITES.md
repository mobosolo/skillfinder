# Concept de l'application et fonctionnalités

Document de référence pour s'assurer que tout le monde (équipe, utilisateurs, développeurs) partage la même vision de l'application.

---

## En une phrase

**L'application est un outil de recrutement (ATS — Applicant Tracking System) qui permet aux entreprises de publier des offres d'emploi, de recevoir des CV, et de les faire analyser automatiquement par une IA pour obtenir un score de pertinence et un résumé par candidat.**

---

## Pour qui ?

- **Utilisateurs** : recruteurs, responsables RH, petites et moyennes entreprises qui veulent structurer leurs candidatures et gagner du temps sur le tri des CV.
- **Compte** : un compte = une **entreprise** (identifiée par un nom de société et un email). Pas de compte “candidat” : les candidats envoient leurs CV via d’autres canaux ; c’est l’entreprise qui les importe dans l’appli.

---

## Parcours utilisateur (découverte)

### 1. Arrivée sur l’application (non connecté)

- **Page d’accueil (Landing)**
  - Présentation du produit : hero, fonctionnalités, comment ça marche, tarifs (Free / Pro / Enterprise), témoignages, footer.
  - Liens vers **Connexion** et **Inscription**.

### 2. Inscription et connexion

- **Inscription**

  - Champs : email, mot de passe, nom de l’entreprise.
  - Création du compte avec le **plan Free** par défaut (quota de CV limité, ex. 5 CV / période).
  - Après inscription, l’utilisateur est connecté automatiquement.

- **Connexion**
  - Email + mot de passe.
  - Réception d’un jeton (JWT) pour accéder à l’espace protégé.

### 3. Espace connecté (dashboard)

Une fois connecté, l’utilisateur accède à un **tableau de bord** avec un menu latéral :

- **Tableau de bord**

  - Vue d’ensemble : statistiques (CV analysés, postes ouverts, etc.), graphiques, dernières analyses.
  - Données illustratives ou réelles selon l’implémentation.

- **Postes (Jobs)**

  - **Créer des offres d’emploi** : titre, description, compétences requises, niveau d’expérience.
  - **Lister, modifier, fermer ou supprimer** les postes.
  - Chaque poste affiche le nombre de CV reçus et de candidats shortlistés.

- **Téléverser CV (Upload)**

  - **Choisir un poste** dans la liste des offres.
  - **Déposer des fichiers CV** (PDF ou DOCX), un ou plusieurs.
  - Le système :
    - extrait le texte du CV ;
    - envoie le texte + la description du poste à un **service d’analyse IA** ;
    - reçoit un **score de pertinence** (0–100) et un **résumé** par CV ;
    - enregistre chaque fichier comme un **candidat** lié au poste, avec score, résumé et statut (ex. “nouveau”).

- **Résultats**

  - **Voir les candidats par poste** : liste filtrée par offre.
  - Pour chaque candidat : nom (déduit du fichier ou du texte), score, résumé IA, statut.
  - **Filtres** : recherche texte, score minimum.
  - **Changer le statut** : nouveau → shortlisté ou rejeté.
  - **Accéder à la fiche détail** d’un candidat.

- **Fiche candidat**

  - Détail d’un candidat : nom, score, résumé, statut, coordonnées extraites (email, téléphone, lieu si disponibles).
  - Actions : shortlister, rejeter, retour à la liste des résultats.

- **Abonnement**

  - **Voir les plans** : Free, Pro, Enterprise (prix, limite de CV, durée).
  - **Voir l’abonnement actuel** : plan, quota utilisé / limite, date de fin.
  - **Changer de plan** (simulation pour l’instant : “subscribe-mock”) : mise à jour du plan et du quota.

- **Équipe RH**

  - Page de **gestion d’équipe** (membres, rôles).
  - Données pour l’instant **statiques / démo** ; pas encore de vraie gestion multi-utilisateurs en base.

- **Paramètres**
  - **Paramètres entreprise** : nom, email, domaine, logo, clé API (affichage / démo).
  - Données pour l’instant **locales au front** ; pas encore synchronisées avec le backend.

---

## Fonctionnalités techniques (résumé)

| Fonctionnalité          | Description                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Auth**                | Inscription (email, mot de passe, entreprise), connexion, JWT, session (localStorage).                     |
| **Plans / Quotas**      | 3 plans (Free, Pro, Enterprise) avec limite de CV par période ; vérification du quota avant chaque upload. |
| **Postes**              | CRUD postes (titre, description, compétences, expérience, statut ouvert/fermé).                            |
| **Upload CV**           | Fichiers PDF/DOCX, extraction de texte, envoi à l’IA, enregistrement candidat (score, résumé, statut).     |
| **Candidats**           | Liste par poste, détail, mise à jour du statut (nouveau / shortlisté / rejeté), suppression.               |
| **IA**                  | Service externe (microservice Python) : reçoit texte CV + description poste, renvoie score + résumé.       |
| **Abonnement**          | Liste des plans, abonnement courant, changement de plan (mock).                                            |
| **Équipe / Paramètres** | UI prête ; logique métier et persistance à venir.                                                          |

---

## Ce que l’utilisateur ne fait pas dans l’appli

- Les **candidats** ne s’inscrivent pas dans l’appli : ce sont les recruteurs qui importent leurs CV.
- Pas de **envoi de candidature par le candidat** depuis l’appli : l’entreprise récupère les CV ailleurs (email, autre outil) et les dépose dans “Téléverser CV”.
- Pas encore de **paiement réel** : changement de plan en mode “mock”.
- Pas encore de **multi-utilisateurs / rôles** réels (équipe RH et paramètres sont en démo).

---

## Résumé pour une présentation “découverte”

1. **C’est quoi ?** Un outil de recrutement pour entreprises : publier des offres, importer des CV, les faire noter et résumer par une IA.
2. **Pour qui ?** Recruteurs, RH, PME.
3. **Inscription** : email, mot de passe, nom de l’entreprise → plan Free.
4. **Principales actions** : créer des postes → téléverser des CV (PDF/DOCX) sur un poste → voir les candidats avec score et résumé IA → shortlister ou rejeter.
5. **Abonnement** : 3 plans (Free / Pro / Enterprise) avec quotas de CV ; changement de plan en mock.
6. **Équipe et paramètres** : interfaces présentes ; logique complète à venir.

Ce document sert de référence commune pour le concept et toutes les fonctionnalités de l’appli.
