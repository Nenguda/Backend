const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('../middleware/authMiddleware');

// Get all products (exclude deleted)
router.get('/', async (req, res) => {
    try {
        const [products] = await pool.query('SELECT * FROM Products WHERE isDeleted=0');
        res.json(products);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add product (Admin only)
router.post('/', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);

    const { name, description, price, quantity, size, category, imageUrl } = req.body;
    try {
        await pool.query(
            'INSERT INTO Products (name,description,price,quantity,size,category,imageUrl) VALUES (?,?,?,?,?,?,?)',
            [name, description, price, quantity, size, category, imageUrl]
        );
        res.json({ success: true, message: 'Product added' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update product (Admin only)
router.put('/:id', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);

    const { id } = req.params;
    const { price, quantity } = req.body;

    try {
        await pool.query('UPDATE Products SET price=?, quantity=? WHERE id=?', [price, quantity, id]);
        res.json({ success:true, message:'Product updated' });
    } catch(err){
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Soft delete product (Admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);

    const { id } = req.params;
    try {
        await pool.query('UPDATE Products SET isDeleted=1 WHERE id=?', [id]);
        res.json({ success:true, message:'Product deleted' });
    } catch(err){
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

