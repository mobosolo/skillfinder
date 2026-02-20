require('dotenv').config(); // Load environment variables from .env file

const express = require('express');
const cors = require('cors');
const { setupDatabase, getPool } = require('./database'); // Import getPool
const path = require('path'); // Import path module
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY); // Initialize Stripe

const app = express();
const PORT = process.env.PORT || 3001;

// Webhook for Stripe (must be before express.json())
app.post(
  "/api/stripe-webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error(`⚠️  Webhook signature verification failed.`, err.message);
      return res.sendStatus(400);
    }

    const pool = getPool();

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object;
        console.log("Checkout Session Completed:", session);

        const userId = session.metadata.userId;
        const planId = session.metadata.planId;
        const customerId = session.customer;
        const subscriptionId = session.subscription;

        if (userId && planId && customerId && subscriptionId) {
          try {
            // Fetch plan details to get cv_limit and duration_days
            const planResult = await pool.query(
              "SELECT cv_limit, duration_days FROM plans WHERE id = $1",
              [planId]
            );

            if (planResult.rows.length === 0) {
              console.error(`Plan with ID ${planId} not found for user ${userId}.`);
              return res.sendStatus(400);
            }
            const { cv_limit, duration_days } = planResult.rows[0];

            const now = new Date();
            const subscriptionEndDate = new Date();
            subscriptionEndDate.setDate(now.getDate() + duration_days);

            await pool.query(
              `UPDATE users
               SET plan_id = $1,
                   subscription_status = 'active',
                   subscription_end_date = $2,
                   cv_quota_limit = $3,
                   cv_quota_used = 0,
                   stripe_customer_id = $4,
                   stripe_subscription_id = $5
               WHERE id = $6`,
              [
                planId,
                subscriptionEndDate.toISOString(),
                cv_limit,
                customerId,
                subscriptionId,
                userId,
              ]
            );
            console.log(`User ${userId} subscribed to plan ${planId} successfully.`);
          } catch (dbError) {
            console.error("Error updating user subscription in DB:", dbError);
            return res.sendStatus(500);
          }
        } else {
          console.error("Missing metadata in checkout session:", session.metadata);
          return res.sendStatus(400);
        }
        break;
      case "customer.subscription.deleted":
        const deletedSubscription = event.data.object;
        console.log("Subscription Deleted:", deletedSubscription);
        try {
          await pool.query(
            `UPDATE users
             SET subscription_status = 'cancelled',
                 subscription_end_date = NOW()
             WHERE stripe_subscription_id = $1`,
            [deletedSubscription.id]
          );
          console.log(`Subscription ${deletedSubscription.id} cancelled in DB.`);
        } catch (dbError) {
          console.error("Error updating cancelled subscription in DB:", dbError);
          return res.sendStatus(500);
        }
        break;
      case "invoice.payment_failed":
        const failedInvoice = event.data.object;
        console.log("Invoice Payment Failed:", failedInvoice);
        // Optionally update subscription status to 'past_due' or similar
        try {
            if (failedInvoice.subscription) {
                await pool.query(
                    `UPDATE users
                     SET subscription_status = 'past_due'
                     WHERE stripe_subscription_id = $1`,
                    [failedInvoice.subscription]
                );
                console.log(`Subscription ${failedInvoice.subscription} marked as past_due.`);
            }
        } catch (dbError) {
            console.error("Error updating subscription to past_due in DB:", dbError);
            return res.sendStatus(500);
        }
        break;
      // ... handle other event types
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.sendStatus(200);
  }
);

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
const adminRoutes = require('./routes/admin'); // Import admin routes

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobsRoutes); // Mount jobs routes
app.use('/api/candidates', candidatesRoutes); // Mount candidates routes
app.use('/api/subscriptions', subscriptionsRoutes); // Mount subscriptions routes
app.use('/api/team', teamRoutes); // Mount team routes
app.use('/api/company', companyRoutes); // Mount company routes
app.use('/api/admin', adminRoutes); // Mount admin routes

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
