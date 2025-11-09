const express = require("express");
const router = express.Router();
const db = require("../db"); // this is a promise-based mysql2 connection

// GET all events
router.get("/", async (req, res) => {
  try {
    const [results] = await db.query("SELECT * FROM Events ORDER BY date ASC");
    res.json(results);
  } catch (err) {
    console.error("Error fetching events:", err);
    res.status(500).send("Error fetching events");
  }
});

// POST a new event
router.post("/", async (req, res) => {
  const { title, description, date, location, created_by, organized_by } = req.body;

  if (!title || !date || !location || !created_by || !organized_by) {
    return res.status(400).send("Missing required fields");
  }

  const query = `
    INSERT INTO Events (title, description, date, location, created_by, organized_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  try {
    await db.query(query, [title, description, date, location, created_by, organized_by]);
    res.json({ message: "Event created" });
  } catch (err) {
    console.error("Error inserting event:", err);
    res.status(500).send("Event creation failed");
  }
});

// DELETE an event by event_id
router.delete("/:event_id", async (req, res) => {
  const eventId = req.params.event_id;  // Use event_id instead of id
  try {
    const [result] = await db.query("DELETE FROM Events WHERE event_id = ?", [eventId]);  // Change 'id' to 'event_id'
    if (result.affectedRows === 0) {
      return res.status(404).send("Event not found");
    }
    res.json({ message: "Event Deleted" });
  } catch (err) {
    console.error("Error deleting event:", err);
    res.status(500).json({ error: "Failed to delete event", details: err.message });
  }
});



module.exports = router;
