const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const multer = require('multer');
const db = require('../../db'); 
const { adminRequired } = require('../middlewares/auth');
const productController = require('../controllers/productController');
const orderController = require('../controllers/orderController');

// --- MULTER STORAGE CONFIGURATION ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/images/'); // Ensure this folder exists
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// --- 1. LOGIN ROUTE ---
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await db.execute('SELECT * FROM users WHERE email = ? AND role = "admin"', [email]);
        if (rows.length === 0) return res.status(401).json({ message: "Invalid Admin Credentials" });

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid Admin Credentials" });

        const token = jwt.sign({ id: user.id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '12h' });
        res.json({ token, isAdmin: true, name: user.name });
    } catch (err) {
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// --- 2. VERIFY ROUTE ---
router.get('/verify', adminRequired, (req, res) => {
    res.json({ valid: true });
});

// --- 3. PROTECTED ROUTES ---
router.use(adminRequired);

router.post('/products', upload.single('image'), productController.create);
router.put('/products/:id', upload.single('image'), productController.update);
router.delete('/products/:id', productController.remove);

router.get('/orders', orderController.listAll);
router.put('/orders/:id/status', orderController.updateStatus);

module.exports = router;