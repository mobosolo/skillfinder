require('dotenv').config(); // Load environment variables from .env file

const express = require('express');
const cors = require('cors');
const { setupDatabase } = require('./database');
const path = require('path'); // Import path module

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // To parse JSON bodies

// Serve static files from the 'uploads' directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const authRoutes = require('./routes/auth');
const jobsRoutes = require('./routes/jobs'); // Import jobs routes
const candidatesRoutes = require('./routes/candidates'); // Import candidates routes
const subscriptionsRoutes = require('./routes/subscriptions'); // Import subscriptions routes
const teamRoutes = require('./routes/team'); // Import team routes
const companyRoutes = require('./routes/company'); // Import company routes

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobsRoutes); // Mount jobs routes
app.use('/api/candidates', candidatesRoutes); // Mount candidates routes
app.use('/api/subscriptions', subscriptionsRoutes); // Mount subscriptions routes
app.use('/api/team', teamRoutes); // Mount team routes
app.use('/api/company', companyRoutes); // Mount company routes

// Basic route to check if the server is running
app.get('/', (req, res) => {
  res.send('Le serveur backend est en marche !');
});

// Setup the database and then start the server
setupDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Le serveur écoute sur le port ${PORT}`);
  });
}).catch(error => {
  console.error("Erreur lors de la configuration de la base de données:", error);
  process.exit(1); // Exit if DB setup fails
});