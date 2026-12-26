
// Entry point for the backend server
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');

// Load environment variables for local development
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// Middleware
app.use(express.json());

const clientUrl = process.env.CLIENT_URL?.trim().replace(/\/+$/, '');

app.use(cors(
  clientUrl
    ? { origin: clientUrl, credentials: true }
    : { origin: true, credentials: true }
));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'CampusTrace API is running',
    time: new Date().toISOString()
  });
});

// API routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/lost', require('./routes/lostItemRoutes'));
app.use('/api/found', require('./routes/foundItemRoutes'));
app.use('/api/claims', require('./routes/claimRoutes'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error'
  });
});

// Local development only
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB(process.env.MONGODB_URI)
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
      });
    })
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = app;
