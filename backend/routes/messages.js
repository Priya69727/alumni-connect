const express = require('express');
const router = express.Router();
const db = require('../db'); // <-- Add this line

// Send Message
router.post('/send', async (req, res) => {
  const { sender_id, receiver_id, content } = req.body;
  try {
    await db.query('INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)', [sender_id, receiver_id, content]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Get Received Messages
router.get('/received/:id', async (req, res) => {
  const receiver_id = req.params.id;
  try {
    const [messages] = await db.query(
      `SELECT m.*, a.name as sender_name, a.email as sender_email
       FROM messages m
       JOIN alumni a ON m.sender_id = a.alumni_id
       WHERE m.receiver_id = ? ORDER BY m.timestamp DESC`,
      [receiver_id]
    );
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});


// messages.js (Backend route for sent messages)
router.get('/sent/:id', async (req, res) => {
  const sender_id = req.params.id; // Get the alumni ID from the URL
  try {
    const [messages] = await db.query(
      `SELECT m.*, a.name as receiver_name, a.email as receiver_email
       FROM messages m
       JOIN alumni a ON m.receiver_id = a.alumni_id
       WHERE m.sender_id = ? ORDER BY m.timestamp DESC`,
      [sender_id]
    );
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch sent messages' });
  }
});



module.exports = router;
