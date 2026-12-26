// Entry point for the backend server
// server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');

// Load env variables
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// Global middleware                // same-origin deployment; CORS remains available for local development
app.use(express.json());         // parse JSON bodies

const clientUrl = process.env.CLIENT_URL?.trim().replace(/\/+$/, "");

app.use(cors(
  clientUrl
    ? { origin: clientUrl, credentials: true }
    : { origin: true, credentials: true }
));

// Connect to MongoDB
// Connect lazily in the serverless entry point; cached connection is reused across invocations.


// Health check route (good for testing)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/lost', require('./routes/lostItemRoutes'));
app.use('/api/found', require('./routes/foundItemRoutes'));
app.use('/api/claims', require('./routes/claimRoutes'));


app.use((req, res) => res.status(404).json({ message: 'API route not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB(process.env.MONGODB_URI).then(() => app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  })).catch(err => { console.error(err); process.exit(1); });
}

module.exports = app;
