-- ====================================
-- Simplified Database Schema for Supabase
-- Educational Game Platform
-- ====================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ====================================
-- USERS TABLE
-- ====================================
CREATE TABLE users (
  userID VARCHAR(50) PRIMARY KEY,
  password VARCHAR(255) NOT NULL,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================
-- TEACHERS TABLE
-- ====================================
CREATE TABLE teachers (
  teacherID VARCHAR(50) PRIMARY KEY,
  userID VARCHAR(50) NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (userID) REFERENCES users(userID) ON DELETE CASCADE
);

-- ====================================
-- STUDENTS TABLE
-- ====================================
CREATE TABLE students (
  studentID VARCHAR(50) PRIMARY KEY,
  userID VARCHAR(50) NOT NULL UNIQUE,
  starsNumber INTEGER DEFAULT 0,
  grade VARCHAR(50),
  school VARCHAR(200),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (userID) REFERENCES users(userID) ON DELETE CASCADE
);

-- ====================================
-- UNITS TABLE
-- ====================================
CREATE TABLE units (
  unitID SERIAL PRIMARY KEY,
  unitNumber INTEGER NOT NULL UNIQUE,
  unitName VARCHAR(200) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================
-- AWARDS TABLE
-- ====================================
CREATE TABLE awards (
  awardID SERIAL PRIMARY KEY,
  badgeName VARCHAR(200) NOT NULL UNIQUE,
  badgeNumber INTEGER NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================
-- STUDENT_AWARDS TABLE
-- ====================================
CREATE TABLE student_awards (
  id SERIAL PRIMARY KEY,
  studentID VARCHAR(50) NOT NULL,
  awardID INTEGER NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (studentID) REFERENCES students(studentID) ON DELETE CASCADE,
  FOREIGN KEY (awardID) REFERENCES awards(awardID) ON DELETE CASCADE,
  UNIQUE (studentID, awardID)
);

-- ====================================
-- GAME TABLES (TO BE IMPLEMENTED)
-- ====================================

-- Mapping Game Attempts
CREATE TABLE mapping_game_attempts (
  id SERIAL PRIMARY KEY,
  studentid VARCHAR(50) NOT NULL,
  unitid INTEGER NOT NULL,
  post_class BOOLEAN DEFAULT FALSE,

  attempt_number INTEGER NOT NULL DEFAULT 1,
  placed_icons INTEGER NOT NULL DEFAULT 0,
  total_icons INTEGER NOT NULL DEFAULT 0,

  snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  FOREIGN KEY (studentid) REFERENCES students(studentID) ON DELETE CASCADE,
  FOREIGN KEY (unitid) REFERENCES units(unitID) ON DELETE CASCADE
);

-- Sorting Game Attempts  
CREATE TABLE sorting_game_attempts (
  id SERIAL PRIMARY KEY,
  studentID VARCHAR(50) NOT NULL,
  unitID INTEGER NOT NULL,
  post_class BOOLEAN DEFAULT FALSE,

  attempt_number INTEGER NOT NULL,
  score_correct INTEGER NOT NULL,
  score_total INTEGER NOT NULL,

  snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  FOREIGN KEY (studentID) REFERENCES students(studentID) ON DELETE CASCADE,
  FOREIGN KEY (unitID) REFERENCES units(unitID) ON DELETE CASCADE
);

CREATE INDEX idx_sorting_game_studentID ON sorting_game_attempts(studentID);
CREATE INDEX idx_sorting_game_unitID ON sorting_game_attempts(unitID);
CREATE INDEX idx_sorting_game_created_at ON sorting_game_attempts(created_at);

-- Dialogue Game Attempts
CREATE TABLE dialogue_game_attempts (
  id SERIAL PRIMARY KEY,
  studentID VARCHAR(50) NOT NULL,
  unitID INTEGER NOT NULL DEFAULT 6,
  post_class BOOLEAN DEFAULT FALSE,

  attempt_number INTEGER NOT NULL DEFAULT 1,
  healthy_count INTEGER NOT NULL DEFAULT 0,
  moderate_count INTEGER NOT NULL DEFAULT 0,
  unhealthy_count INTEGER NOT NULL DEFAULT 0,

  snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  FOREIGN KEY (studentID) REFERENCES students(studentID) ON DELETE CASCADE,
  FOREIGN KEY (unitID) REFERENCES units(unitID) ON DELETE CASCADE
);

-- ====================================
-- INDEXES FOR PERFORMANCE
-- ====================================
CREATE INDEX idx_students_userID ON students(userID);
CREATE INDEX idx_teachers_userID ON teachers(userID);
CREATE INDEX idx_student_awards_studentID ON student_awards(studentID);
CREATE INDEX idx_student_awards_awardID ON student_awards(awardID);
CREATE INDEX idx_units_unitNumber ON units(unitNumber);

-- Game tables indexes
CREATE INDEX idx_mapping_game_studentid ON mapping_game_attempts(studentid);
CREATE INDEX idx_mapping_game_unitid ON mapping_game_attempts(unitid);
CREATE INDEX idx_mapping_game_created_at ON mapping_game_attempts(created_at);
CREATE INDEX idx_sorting_game_studentID ON sorting_game_attempts(studentID);
CREATE INDEX idx_sorting_game_unitID ON sorting_game_attempts(unitID);
CREATE INDEX idx_sorting_game_created_at ON sorting_game_attempts(created_at);
CREATE INDEX idx_dialogue_game_studentID ON dialogue_game_attempts(studentID);
CREATE INDEX idx_dialogue_game_unitID ON dialogue_game_attempts(unitID);
CREATE INDEX idx_dialogue_game_created_at ON dialogue_game_attempts(created_at);

-- ====================================
-- UPDATED_AT TRIGGERS
-- ====================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mapping_game_attempts_updated_at BEFORE UPDATE ON mapping_game_attempts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ====================================
-- SAMPLE DATA
-- ====================================

-- Insert sample units
INSERT INTO units (unitNumber, unitName) VALUES
(1, 'Map Your World'),
(2, 'Public vs Private'),
(3, 'Big Feelings'),
(4, 'Digital Citizenship'),
(5, 'Online Safety'),
(6, 'Relationships'),
(7, 'Community Engagement'),
(8, 'Media Literacy'),
(9, 'Critical Thinking'),
(10, 'Leadership Skills');

-- Insert sample awards
INSERT INTO awards (badgeName, badgeNumber) VALUES
('Map Explorer', 1),
('Boundaries Pro', 2),
('Best Buddy', 3),
('Digital Champion', 4),
('Communication Expert', 5),
('Safety First', 6);

-- Insert sample users
INSERT INTO users (userID, password, firstName, lastName) VALUES
('teacher001', 'password123', 'Ms.', 'Johnson'),
('student001', 'password123', 'John', 'Doe'),
('student002', 'password123', 'Jane', 'Smith'),
('student003', 'password123', 'Amy', 'Wilson');

-- Insert sample teachers
INSERT INTO teachers (teacherID, userID) VALUES
('teacher001', 'teacher001');

-- Insert sample students
INSERT INTO students (studentID, userID, starsNumber, grade, school) VALUES
('student001', 'student001', 15, 'Grade 5', 'Sunnyville Elementary School'),
('student002', 'student002', 12, 'Grade 5', 'Sunnyville Elementary School'),
('student003', 'student003', 18, 'Grade 5', 'Sunnyville Elementary School');

-- Insert sample student awards
INSERT INTO student_awards (studentID, awardID) VALUES
('student001', 1),
('student001', 2),
('student002', 1),
('student003', 1),
('student003', 2),
('student003', 3);