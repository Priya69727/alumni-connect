// db.js

const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'priya1310',
  database: 'alumni_db' // make sure the name is correct
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Connected to database.');
  }
});

// ✅ Export promise-based connection
module.exports = db.promise();
