const db = require('../models/db');

exports.create = async (req, res) => {
  // expects { items: [{product_id, quantity}], token identifies user }
  const userId = req.user.id;
  const items = req.body.items || [];
  if (!items.length) return res.status(400).json({ message: 'Cart empty' });

  // calculate total and check stock
  let total = 0;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    for (const it of items) {
      const [pRows] = await conn.query('SELECT * FROM products WHERE id = ?', [it.product_id]);
      if (!pRows.length) throw new Error('Invalid product');
      const product = pRows[0];
      if (product.stock < it.quantity) throw new Error('Not enough stock: ' + product.name);
      total += product.price * it.quantity;
    }

    const [orderRes] = await conn.query('INSERT INTO orders (user_id,total) VALUES (?,?)', [userId, total]);
    const orderId = orderRes.insertId;

    for (const it of items) {
      const [pRows] = await conn.query('SELECT * FROM products WHERE id = ?', [it.product_id]);
      const product = pRows[0];
      await conn.query('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?,?,?,?)', [orderId, it.product_id, it.quantity, product.price]);
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [it.quantity, it.product_id]);
    }

    await conn.commit();
    res.json({ message: 'Order placed', orderId });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ message: err.message });
  } finally {
    conn.release();
  }
};

exports.listForUser = async (req, res) => {
  const userId = req.user.id;
  const [orders] = await db.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);
  res.json(orders);
};

exports.listAll = async (req, res) => {
  const [orders] = await db.query('SELECT o.*, u.email, u.name FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC');
  res.json(orders);
};

exports.getOrderItems = async (req, res) => {
  const orderId = req.params.id;
  const [items] = await db.query('SELECT oi.*, p.name, p.image FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?', [orderId]);
  res.json(items);
};

exports.updateStatus = async (req, res) => {
  const id = req.params.id;
  const { status } = req.body;
  await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  res.json({ message: 'Updated' });
};
