-- Create database
CREATE DATABASE IF NOT EXISTS alumni_db;
USE alumni_db;

-- Drop tables in reverse dependency order

DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS Events;
DROP TABLE IF EXISTS Announcement;
DROP TABLE IF EXISTS Alumni;

-- 1. Alumni table (merged fields from both schemas)
CREATE TABLE IF NOT EXISTS Alumni (
  alumni_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE CHECK (
    email REGEXP '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  ),
  password VARCHAR(255) NOT NULL,
  batch_year INT NOT NULL,
  phone VARCHAR(15) NULL CHECK (
    phone IS NULL OR phone REGEXP '^[6-9][0-9]{9}$'
  ),
  profile_picture VARCHAR(255),
  designation VARCHAR(100),
  organization VARCHAR(100),
  bio TEXT,
  degree VARCHAR(50),
  department VARCHAR(50),
  current_job VARCHAR(100),
  company VARCHAR(100),
  location VARCHAR(100),
  LinkedIn_profile VARCHAR(255) NULL CHECK (
    LinkedIn_profile IS NULL OR LinkedIn_profile REGEXP '^https://(www\\.)?linkedin\\.com/in/[A-Za-z0-9_-]+/?$'
  ),
  achievements TEXT
);

-- 2. Events table
CREATE TABLE IF NOT EXISTS Events (
  event_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255), 
  date DATE, 
  description TEXT,
  location VARCHAR(100),
  created_by INT,
  organized_by INT,
  FOREIGN KEY (created_by) REFERENCES Alumni(alumni_id),
  FOREIGN KEY (organized_by) REFERENCES Alumni(alumni_id)
);

CREATE TABLE IF NOT EXISTS messages (
  message_id INT AUTO_INCREMENT PRIMARY KEY,
  sender_type ENUM('Alumni', 'Admin') DEFAULT 'Alumni',
  sender_id INT NOT NULL,
  receiver_type ENUM('Alumni', 'Admin') DEFAULT 'Alumni',
  receiver_id INT NOT NULL,
  content TEXT NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES Alumni(alumni_id),
  FOREIGN KEY (receiver_id) REFERENCES Alumni(alumni_id)
);

CREATE TABLE IF NOT EXISTS Announcement (
  announcement_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  content TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  post_type ENUM('General', 'Job', 'Event') DEFAULT 'General',
  posted_by_id INT,
  FOREIGN KEY (posted_by_id) REFERENCES Alumni(alumni_id)
);


