const db = require('../../db'); 

// 1. Fetch all products
exports.list = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM products ORDER BY id DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 2. Fetch a single product
exports.get = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 3. Create a new product
exports.create = async (req, res) => {
    try {
        const { name, description, price, stock } = req.body;
        // Changed image_url to image
        const imagePath = req.file ? '/public/images/' + req.file.filename : '/public/images/default.png';

        const [result] = await db.query(
            'INSERT INTO products (name, description, price, image, stock) VALUES (?, ?, ?, ?, ?)', 
            [name, description, price, imagePath, stock || 0]
        );

        res.status(201).json({ id: result.insertId, message: "Created" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 4. Update an existing product
exports.update = async (req, res) => {
    const { id } = req.params;
    const { name, description, price, stock } = req.body;
    
    try {
        // Changed image_url to image in the SELECT
        const [existing] = await db.query('SELECT image FROM products WHERE id = ?', [id]);
        if (existing.length === 0) return res.status(404).json({ message: 'Product not found' });

        const fields = [];
        const values = [];

        if (name) { fields.push('name = ?'); values.push(name); }
        if (description !== undefined) { fields.push('description = ?'); values.push(description); }
        if (price) { fields.push('price = ?'); values.push(price); }
        if (stock !== undefined) { fields.push('stock = ?'); values.push(stock); }
        
        if (req.file) { 
            fields.push('image = ?'); 
            values.push('/public/images/' + req.file.filename); 
        }

        if (fields.length === 0) return res.status(400).json({ message: 'No changes detected' });

        values.push(id);
        const sql = `UPDATE products SET ${fields.join(', ')} WHERE id = ?`;
        
        await db.query(sql, values);
        res.json({ message: 'Updated successfully' });

    } catch (err) {
        console.error("Update Error:", err.message);
        res.status(500).json({ error: "Database update failed." });
    }
};

// 5. Delete a product
exports.remove = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM products WHERE id = ?', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};