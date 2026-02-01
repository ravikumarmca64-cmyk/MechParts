require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const passport = require('passport');

// 1. Database Connection 
const db = require('./db'); 

// 2. Route Imports
const authRoutes = require('./src/routes/auth');
const productRoutes = require('./src/routes/products');
const orderRoutes = require('./src/routes/orders');
const adminRoutes = require('./src/routes/admin');

// 3. Passport (Google OAuth)
if (process.env.GOOGLE_CLIENT_ID) {
    require('./src/passport')();
}

const app = express();

// --- MIDDLEWARE ---
// Explicit CORS configuration to allow PUT and DELETE
app.use(cors({
    origin: true, // Allows all origins during development, or set to 'http://localhost:3000'
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets (This MUST be defined before the view routing)
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));

app.use(passport.initialize());

// --- API ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// --- VIEW ROUTING ---
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Fix: Improved Admin routing to prevent 404s
app.get('/admin/:page', (req, res) => {
    const page = req.params.page;
    res.sendFile(path.join(__dirname, 'views', 'admin', page.endsWith('.html') ? page : `${page}.html`));
});

// --- ERROR HANDLING ---
// This will log the EXACT error causing the 500 in your console
app.use((err, req, res, next) => {
    console.error("Critical Server Error:", err.message);
    console.error(err.stack);
    res.status(500).json({ 
        message: 'Internal Server Error',
        error: err.message 
    });
});

// --- SERVER START ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`
    🚀 MechParts server is live!
    -------------------------------------------
    Main Site:  http://localhost:${PORT}
    Admin Area: http://localhost:${PORT}/admin/admin-login.html
    -------------------------------------------
    `);
});