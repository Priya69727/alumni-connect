const express = require("express");
const { body, validationResult } = require('express-validator');
const router = express.Router();
const db = require("../db"); // Import promise-based db connection

// GET profile by ID with error handling
router.get("/:id", async (req, res) => {
  console.log("✅ [profile.js] GET /api/profile/:id called with ID =", req.params.id);
  try {
    const [results] = await db.query(
      `SELECT 
        alumni_id, name, email, batch_year, phone, designation,
        organization, degree, department, current_job,
        company, location, LinkedIn_profile, bio
       FROM Alumni 
       WHERE alumni_id = ?`, 
      [req.params.id]
    );
    
    if (results.length === 0) {
      return res.status(404).json({ 
        success: false,
        error: "Profile not found" 
      });
    }
    

    // Check for missing fields and set default values if necessary
    const profile = results[0];
    const response = {
      alumni_id: profile.alumni_id,
      name: profile.name || '',
      email: profile.email || '',
      batch_year: profile.batch_year || '',
      phone: profile.phone || '',
      designation: profile.designation || '',
      organization: profile.organization || '',
      degree: profile.degree || '',
      department: profile.department || '',
      current_job: profile.current_job || '',
      company: profile.company || '',
      location: profile.location || '',
      LinkedIn_profile: profile.LinkedIn_profile || '',
      bio: profile.bio || ''
    };

    // Return the profile data
    res.json(response);
    
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ 
      success: false,
      error: "Database error" 
    });
  }
});

// Validation middleware
const validateProfile = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Invalid email address'),
  body('batch_year').isInt({ min: 1900, max: new Date().getFullYear() }).withMessage('Batch year must be a valid year.'),
  body('phone')
    .optional({ checkFalsy: true })
    .matches(/^[6-9][0-9]{9}$/)
    .withMessage('Phone number must be 10 digits starting with 6-9, if provided.'),
  body('LinkedIn_profile')
    .optional({ checkFalsy: true })
    .matches(/^https:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+\/?$/)
    .withMessage('LinkedIn profile URL must be a valid format (e.g., https://www.linkedin.com/in/yourprofile), if provided.')
];

// PUT update profile with validation
router.put("/:id", validateProfile, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      errors: errors.array() 
    });
  }

  try {
    const { id } = req.params;
    const {
      name, email, batch_year, phone, designation,
      organization, degree, department, current_job,
      company, location, LinkedIn_profile, bio
    } = req.body;

    // SQL query
    const [result] = await db.query(
      `UPDATE Alumni SET
        name = ?, email = ?, batch_year = ?,
        phone = ?, designation = ?, organization = ?,
        degree = ?, department = ?, current_job = ?,
        company = ?, location = ?, LinkedIn_profile = ?, bio = ?
       WHERE alumni_id = ?`,
      [
        name, email, batch_year,
        phone, designation, organization,
        degree, department, current_job,
        company, location, LinkedIn_profile, bio,
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        error: "Profile not found" 
      });
    }

    return res.status(200).json({ 
      success: true,
      message: "Profile updated successfully" 
    });

  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ 
      success: false,
      error: "Database error",
      details: err.message // Include error details for debugging
    });
  }
});

module.exports = router;
