
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');

// Load local environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// Trust Vercel proxy
app.set('trust proxy', 1);

// Frontend URL
const CLIENT_URL = 'https://campus-trace-umber.vercel.app';

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// CORS configuration
app.use(cors({
    origin: [
        CLIENT_URL,
        'http://localhost:5173'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.options('*', cors());

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'CampusTrace backend is running',
        frontend: CLIENT_URL,
        timestamp: new Date().toISOString()
    });
});

// API routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/lost', require('./routes/lostItemRoutes'));
app.use('/api/found', require('./routes/foundItemRoutes'));
app.use('/api/claims', require('./routes/claimRoutes'));

// Unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API route not found',
        requestedUrl: req.originalUrl
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Backend error:', err);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error'
    });
});

// MongoDB connection cache
let dbPromise = null;

async function initializeDB() {
    if (!dbPromise) {
        dbPromise = connectDB(process.env.MONGODB_URI)
            .catch(error => {
                dbPromise = null;
                throw error;
            });
    }

    return dbPromise;
}

// Serverless handler
module.exports = async (req, res) => {
    try {
        await initializeDB();
        return app(req, res);
    } catch (error) {
        console.error('MongoDB connection error:', error);

        return res.status(500).json({
            success: false,
            message: 'Database connection failed'
        });
    }
};

// Local development
const PORT = process.env.PORT || 5000;

if (require.main === module) {
    initializeDB()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`CampusTrace backend running on port ${PORT}`);
            });
        })
        .catch(error => {
            console.error(error);
            process.exit(1);
        });
}
