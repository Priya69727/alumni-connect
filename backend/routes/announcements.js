const express = require("express");
const router = express.Router();
const db = require('../db');

// ✅ Create a new announcement
router.post("/create", async (req, res) => {
  const { title, content, posted_by_id, post_type } = req.body;

  if (!title || !content || !posted_by_id || !post_type) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const query = `
    INSERT INTO Announcement (title, content, posted_by_id, post_type)
    VALUES (?, ?, ?, ?)
  `;

  try {
    const [result] = await db.query(query, [title, content, posted_by_id, post_type]);
    res.json({ message: "Announcement created successfully", id: result.insertId });
  } catch (err) {
    console.error("Error creating announcement:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ✅ Get all announcements (default)
router.get("/", async (req, res) => {
  const query = `
    SELECT a.announcement_id, a.title, a.content, a.post_type, a.timestamp, al.name AS posted_by
    FROM Announcement a
    JOIN Alumni al ON a.posted_by_id = al.alumni_id
    ORDER BY a.timestamp DESC
  `;

  try {
    const [results] = await db.query(query);
    res.json(results);
  } catch (err) {
    console.error("Error fetching announcements:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ✅ Get all announcements from /all
router.get("/all", async (req, res) => {
  const query = `
    SELECT a.announcement_id, a.title, a.content, a.post_type, a.timestamp, al.name AS posted_by
    FROM Announcement a
    JOIN Alumni al ON a.posted_by_id = al.alumni_id
    ORDER BY a.timestamp DESC
  `;

  try {
    const [results] = await db.query(query);
    res.json(results);
  } catch (err) {
    console.error("Error fetching announcements:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ✅ Get announcements by specific alumni
router.get("/by/:alumniId", async (req, res) => {
  const alumniId = req.params.alumniId;

  const query = `
    SELECT announcement_id, title, content, post_type, timestamp
    FROM Announcement
    WHERE posted_by_id = ?
    ORDER BY timestamp DESC
  `;

  try {
    const [results] = await db.query(query, [alumniId]);
    res.json(results);
  } catch (err) {
    console.error("Error fetching announcements by alumni:", err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
