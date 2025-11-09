const express = require("express");
const router = express.Router();
const db = require('../db');


//  Get all alumni
router.get("/all", async (req, res) => {
  const query = "SELECT alumni_id, name, email, batch_year, designation, organization FROM Alumni";

  try {
    const [results] = await db.query(query);
    res.json(results);
  } catch (err) {
    console.error("Error fetching alumni:", err);
    res.status(500).json({ error: "Database error" });
  }
});


// ✅ Register new alumni
router.post("/register", async (req, res) => {
  const { name, email, password, batch_year } = req.body;

  if (!name || !email || !password || !batch_year) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const query = `
    INSERT INTO Alumni (name, email, password, batch_year)
    VALUES (?, ?, ?, ?)
  `;

  try {
    const [result] = await db.query(query, [name, email, password, batch_year]);
    res.json({ alumni_id: result.insertId });
  } catch (err) {
    console.error("❌ Registration failed:", err.sqlMessage || err.message);
    res.status(500).json({ error: "Database error: " + (err.sqlMessage || err.message) });
  }
});

// ✅ Login alumni
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const query = `
    SELECT alumni_id, name, email, batch_year
    FROM Alumni
    WHERE email = ? AND password = ?
  `;

  try {
    const [results] = await db.query(query, [email, password]);

    if (results.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    res.json(results[0]);
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ✅ Get profile by ID
router.get("/:id", async (req, res) => {
  const alumniId = req.params.id;

  const query = `
    SELECT alumni_id, name, email, batch_year, designation, organization
    FROM Alumni
    WHERE alumni_id = ?
  `;

  try {
    const [results] = await db.query(query, [alumniId]);

    if (results.length === 0) {
      return res.status(404).json({ error: "Alumni not found" });
    }

    res.json(results[0]);
  } catch (err) {
    console.error("Error fetching profile:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ✅ Update profile by ID
router.put("/:id", async (req, res) => {
  const alumniId = req.params.id;
  const { name, email, batch_year, designation, organization } = req.body;

  const query = `
    UPDATE Alumni
    SET name = ?, email = ?, batch_year = ?, designation = ?, organization = ?
    WHERE alumni_id = ?
  `;

  try {
    await db.query(query, [name, email, batch_year, designation, organization, alumniId]);
    res.json({ message: "Profile updated successfully" });
  } catch (err) {
    console.error("Error updating profile:", err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
