const app = require('../backend/server');
const connectDB = require('../backend/config/db');

module.exports = async (req, res) => {
  try {
    await connectDB(process.env.MONGODB_URI);
    return app(req, res);
  } catch (error) {
    console.error('API initialization error:', error);
    return res.status(500).json({ message: 'Server configuration or database connection error' });
  }
};
