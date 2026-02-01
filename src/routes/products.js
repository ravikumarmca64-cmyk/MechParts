const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController'); // Use a clearer name
const { adminRequired } = require('../middlewares/auth');
const multer = require('multer');

// Standard destination for images
const upload = multer({ dest: 'public/images/' });

// --- PUBLIC ROUTES ---
// These allow customers to see the parts
router.get('/', productController.list); 
router.get('/:id', productController.get);

// --- ADMIN ROUTES ---
// These allow you to manage the inventory
// Note: We use the same controller, but protect these with adminRequired
router.post('/', adminRequired, upload.single('image'), productController.create);
router.put('/:id', adminRequired, upload.single('image'), productController.update);
router.delete('/:id', adminRequired, productController.remove);

module.exports = router;