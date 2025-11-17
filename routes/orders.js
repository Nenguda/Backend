const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('../middleware/authMiddleware');

// Place order
router.post('/', authenticateToken, async (req,res)=>{
    const { items } = req.body; // items = [{ productId, quantity, price }]
    if (!items || !items.length) return res.status(400).json({ message:'No items' });

    try {
        const totalPrice = items.reduce((sum,i)=>sum + i.price*i.quantity,0);

        const [order] = await pool.query('INSERT INTO Orders (userId,totalPrice) VALUES (?,?)', [req.user.id,totalPrice]);
        const orderId = order.insertId;

        for(const item of items){
            await pool.query('INSERT INTO OrderItems (orderId,productId,quantity,price) VALUES (?,?,?,?)', 
                [orderId, item.productId, item.quantity, item.price]);
        }

        res.json({ success:true, message:'Order placed', orderId });
    } catch(err){
        console.error(err);
        res.status(500).json({ message:'Server error' });
    }
});

// Get all orders (Admin)
router.get('/', authenticateToken, async(req,res)=>{
    if(req.user.role !== 'admin') return res.sendStatus(403);

    try{
        const [orders] = await pool.query('SELECT * FROM Orders');
        res.json(orders);
    }catch(err){
        console.error(err);
        res.status(500).json({ message:'Server error' });
    }
});

// Update order status (Admin)
router.put('/:id/status', authenticateToken, async(req,res)=>{
    if(req.user.role !== 'admin') return res.sendStatus(403);

    const { id } = req.params;
    const { status } = req.body;

    try{
        await pool.query('UPDATE Orders SET status=? WHERE id=?', [status,id]);
        res.json({ success:true, message:'Order status updated' });
    }catch(err){
        console.error(err);
        res.status(500).json({ message:'Server error' });
    }
});

module.exports = router;
