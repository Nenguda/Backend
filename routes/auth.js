
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
require('dotenv').config();

// Register
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const [existing] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
        if (existing.length) return res.status(400).json({ message: 'User already exists' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const role = email.endsWith('@PeaQadmin.com') ? 'admin' : 'user';

        await pool.query('INSERT INTO Users (name,email,password,role) VALUES (?,?,?,?)', 
            [name, email, hashedPassword, role]);

        res.json({ success: true, message: 'User registered' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [users] = await pool.query('SELECT * FROM Users WHERE email=?', [email]);
        if (!users.length) return res.status(400).json({ success:false, message: 'User not found' });

        const user = users[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ success:false, message: 'Incorrect password' });

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ success: true, token, role: user.role });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success:false, message: 'Server error' });
    }
});

module.exports = router;
