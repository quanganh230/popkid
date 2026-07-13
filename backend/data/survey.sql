-- ============================================================
-- GREEN SURVEY - Full Database Schema & Seed Data
-- ============================================================

-- Drop tables (for clean re-import)
-- DROP TABLE IF EXISTS answers;
-- DROP TABLE IF EXISTS responses;
-- DROP TABLE IF EXISTS questions;
-- DROP TABLE IF EXISTS contest_participations;
-- DROP TABLE IF EXISTS participations;
-- DROP TABLE IF EXISTS contests;
-- DROP TABLE IF EXISTS surveys;
-- DROP TABLE IF EXISTS faqs;
-- DROP TABLE IF EXISTS users;

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student',
    student_staff_id TEXT,
    class_name TEXT,
    major TEXT,
    enrollment_date TEXT,
    total_points INTEGER DEFAULT 0,
    status TEXT DEFAULT 'approved',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Password for all accounts: password123 (bcrypt hash)
-- $2a$10$... same hash used in DB

INSERT INTO users (full_name, email, password_hash, role, student_staff_id, class_name, major, enrollment_date, total_points, status, created_at) VALUES
('System Administrator', 'admin@survey.edu.vn', '$2a$10$EVCJx3a129QMFRHYy39pUO6C3JCBhRqFLKab93VH1hAcXLaMLac.a', 'admin', NULL, NULL, NULL, NULL, 0, 'approved', '2026-07-13 10:36:49'),
('Dr. Sarah Johnson', 'lecturer@survey.edu.vn', '$2a$10$a7LAQwHxOBdq3Se.K6oEYe75RFeaxnfBA/srO9Do61etCR.Jo.mH2', 'lecturer', 'GV001', 'Faculty of IT', 'Environmental Science', '2015-09-01', 150, 'approved', '2026-07-13 10:36:49'),
('Prof. Michael Chen', 'm.chen@survey.edu.vn', '$2a$10$hash2', 'lecturer', 'GV002', 'Faculty of Science', 'Biology', '2018-01-15', 120, 'approved', '2026-07-13 10:36:49'),
('Dr. Emily Rodriguez', 'e.rodriguez@survey.edu.vn', '$2a$10$hash3', 'lecturer', 'GV003', 'Faculty of Engineering', 'Green Technology', '2020-08-20', 80, 'approved', '2026-07-13 10:36:49'),
('Alex Thompson', 'student@survey.edu.vn', '$2a$10$hash4', 'student', 'SV001', 'CS2024', 'Computer Science', '2024-09-01', 250, 'approved', '2026-07-13 10:36:49'),
('Jessica Williams', 'j.williams@survey.edu.vn', '$2a$10$hash5', 'student', 'SV002', 'ENV2025', 'Environmental Science', '2025-09-01', 180, 'approved', '2026-07-13 10:36:49'),
('David Park', 'd.park@survey.edu.vn', '$2a$10$hash6', 'student', 'SV003', 'BIO2023', 'Biology', '2023-09-01', 200, 'approved', '2026-07-13 10:36:49'),
('Maria Santos', 'm.santos@survey.edu.vn', '$2a$10$hash7', 'student', 'SV004', 'CHM2024', 'Chemistry', '2024-09-01', 90, 'approved', '2026-07-13 10:36:49'),
('James Lee', 'j.lee@survey.edu.vn', '$2a$10$hash8', 'student', 'SV005', 'PHY2025', 'Physics', '2025-09-01', 75, 'approved', '2026-07-13 10:36:49');

-- ============================================================
-- SURVEYS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS surveys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    start_date TEXT,
    end_date TEXT,
    is_active INTEGER DEFAULT 1,
    is_featured INTEGER DEFAULT 0,
    points INTEGER DEFAULT 50,
    created_by INTEGER REFERENCES users(id),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO surveys (title, description, category, start_date, end_date, is_active, is_featured, points, created_by, created_at) VALUES
('Campus Facilities Satisfaction Survey', 'Help us improve the quality of our classrooms, library, cafeteria and other campus facilities.', 'Facilities', '2026-07-01', '2026-08-31', 1, 1, 50, 1, '2026-07-13 10:36:49'),
('Student Environmental Awareness 2026', 'Measure how environmentally aware our students are and identify areas for educational programs.', 'Environment', '2026-07-15', '2026-09-30', 1, 1, 50, 1, '2026-07-13 10:36:49'),
('Online Learning Experience Feedback', 'Share your thoughts on our online courses, learning materials and digital platforms.', 'Academic', '2026-06-01', '2026-12-31', 1, 1, 50, 1, '2026-07-13 10:36:49'),
('Campus Green Initiatives Poll', 'Vote for the green initiatives you would like to see implemented on campus this year.', 'Environment', '2026-07-10', '2026-09-15', 1, 0, 30, 1, '2026-07-13 10:36:49'),
('Mental Health & Wellbeing Check-in', 'A short, anonymous check-in to help us support student wellbeing and mental health services.', 'Wellbeing', '2026-08-01', '2026-10-31', 1, 0, 40, 1, '2026-07-13 10:36:49'),
('Library Services & Resource Usage Survey', 'Help us understand how students use the library and what improvements are needed.', 'Facilities', '2026-08-15', '2026-11-30', 1, 0, 50, 1, '2026-07-13 10:36:49'),
('Campus Transportation & Parking Survey', 'Share your commuting experience and suggest improvements for campus transportation.', 'Facilities', '2026-09-01', '2026-11-15', 1, 0, 40, 1, '2026-07-13 10:36:49'),
('Sustainability Practices at Home Survey', 'Learn about the sustainable habits students practice at home and barriers they face.', 'Environment', '2026-08-20', '2026-10-20', 1, 0, 50, 1, '2026-07-13 10:36:49'),
('Sports & Recreation Facilities Survey', 'Tell us how you use campus sports facilities and what we can do better.', 'Wellbeing', '2026-07-25', '2026-09-30', 1, 0, 40, 1, '2026-07-13 10:36:49'),
('Academic Advising & Career Services Feedback', 'Help us improve academic advising, mentorship and career support services.', 'Academic', '2026-09-10', '2026-12-15', 1, 0, 50, 1, '2026-07-13 10:36:49'),
('Food & Dining Services Satisfaction Survey', 'Rate the quality, variety and sustainability of campus food options.', 'Facilities', '2026-08-05', '2026-10-05', 1, 0, 45, 1, '2026-07-13 10:36:49'),
('Water Conservation Awareness Survey', 'Understand student awareness about water usage and willingness to conserve.', 'Environment', '2026-09-15', '2026-11-30', 1, 0, 35, 1, '2026-07-13 10:36:49'),
('Campus Technology & WiFi Experience', 'Evaluate the quality and accessibility of campus technology infrastructure.', 'Academic', '2026-07-30', '2026-09-30', 1, 0, 40, 1, '2026-07-13 10:36:49'),
('Waste Management & Recycling Habits Survey', 'Assess recycling knowledge and behavior to improve campus waste programs.', 'Environment', '2026-09-01', '2026-10-31', 1, 0, 45, 1, '2026-07-13 10:36:49'),
('Student Mental Health & Stress Management', 'A confidential check-in on student mental health, stress and support system.', 'Wellbeing', '2026-10-01', '2026-12-20', 1, 0, 50, 1, '2026-07-13 10:36:49');

-- ============================================================
-- QUESTIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    survey_id INTEGER NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_type TEXT NOT NULL DEFAULT 'text',
    options TEXT,
    order_num INTEGER DEFAULT 0
);

INSERT INTO questions (survey_id, question_text, question_type, options, order_num) VALUES
-- Survey 1: Campus Facilities
(1, 'How satisfied are you with the overall campus facilities?', 'radio', '["Very Satisfied","Satisfied","Neutral","Dissatisfied","Very Dissatisfied"]', 0),
(1, 'Which facility needs the most improvement?', 'checkbox', '["Classrooms","Library","Cafeteria","Sports Center","Restrooms","Parking"]', 1),
(1, 'What additional facilities would you like to see on campus?', 'text', NULL, 2),
(1, 'Rate the cleanliness of campus buildings.', 'radio', '["Excellent","Good","Average","Poor"]', 3),
-- Survey 2: Environmental Awareness
(2, 'How often do you practice recycling at home?', 'radio', '["Always","Often","Sometimes","Rarely","Never"]', 0),
(2, 'Which environmental issues concern you the most?', 'checkbox', '["Climate Change","Air Pollution","Plastic Waste","Deforestation","Water Scarcity","Biodiversity Loss"]', 1),
(2, 'Have you attended any environmental awareness events on campus?', 'radio', '["Yes, multiple times","Yes, once","No, but I am interested","No, not interested"]', 2),
(2, 'What topics should the university focus on for environmental education?', 'text', NULL, 3),
-- Survey 3: Online Learning
(3, 'How would you rate the quality of online courses?', 'radio', '["Excellent","Good","Average","Below Average","Poor"]', 0),
(3, 'Which platforms do you use for online learning?', 'checkbox', '["Zoom","Google Meet","Microsoft Teams","Moodle","YouTube","Other"]', 1),
(3, 'What challenges do you face with online learning?', 'text', NULL, 2),
(3, 'How can we improve the digital learning experience?', 'text', NULL, 3);

-- ============================================================
-- RESPONSES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    survey_id INTEGER NOT NULL REFERENCES surveys(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    submitted_at TEXT DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO responses (survey_id, user_id, submitted_at) VALUES
(1, 5, '2026-07-14 09:30:00'),
(1, 6, '2026-07-14 11:20:00'),
(2, 5, '2026-07-15 14:10:00');

-- ============================================================
-- ANSWERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    response_id INTEGER NOT NULL REFERENCES responses(id),
    question_id INTEGER NOT NULL REFERENCES questions(id),
    answer_text TEXT
);

INSERT INTO answers (response_id, question_id, answer_text) VALUES
(1, 1, 'Satisfied'),
(1, 2, 'Classrooms,Library'),
(1, 3, 'More study rooms and outdoor seating areas'),
(2, 1, 'Very Satisfied'),
(2, 2, 'Sports Center,Parking'),
(2, 3, 'Solar powered charging stations'),
(3, 5, 'Often'),
(3, 6, 'Climate Change,Plastic Waste');

-- ============================================================
-- CONTESTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS contests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    start_date TEXT,
    end_date TEXT,
    prize TEXT,
    status TEXT DEFAULT 'upcoming' CHECK(status IN ('upcoming','ongoing','finished')),
    winner_id INTEGER REFERENCES users(id),
    winner_announcement TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO contests (title, description, start_date, end_date, prize, status, winner_id, winner_announcement, created_at) VALUES
('Green Idea Challenge 2026', 'Pitch your most creative idea to protect the environment. Open to all students and lecturers.', '2026-08-01', '2026-10-31', '$500 + Certificate of Excellence', 'upcoming', NULL, NULL, '2026-07-13 10:36:49'),
('Campus Clean-up Photo Contest', 'Submit your best photo from a campus clean-up event. Showcase the impact our community can make!', '2026-07-15', '2026-08-30', '$300 + Eco-friendly gift pack', 'ongoing', NULL, NULL, '2026-07-13 10:36:49'),
('Climate Awareness Video Challenge', 'Create a short video (under 2 minutes) that raises awareness about climate change.', '2026-04-01', '2026-06-30', '$400 + Featured on university social media', 'finished', 5, 'Congratulations to Alex Thompson for the inspiring video "Small Steps, Big Impact"!', '2026-07-13 10:36:49');

-- ============================================================
-- CONTEST_PARTICIPATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS contest_participations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contest_id INTEGER NOT NULL REFERENCES contests(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    submission_text TEXT,
    submission_image TEXT,
    submitted_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(contest_id, user_id)
);

-- ============================================================
-- FAQS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS faqs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category TEXT,
    order_num INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO faqs (question, answer, category, order_num, created_at) VALUES
('How do I register an account?', 'Click "Sign up" in the top-right corner, choose your role (Lecturer or Student), complete the form and submit. An Admin will approve your account within 24-48 hours.', 'Account', 0, '2026-07-13 10:36:49'),
('How long does account approval take?', 'Accounts are typically approved within 24-48 business hours. You will be able to sign in once your account is approved.', 'Account', 1, '2026-07-13 10:36:49'),
('How do I participate in a survey?', 'After signing in, visit the Home page or Surveys page, pick an open survey and click "Take Survey" to start.', 'Surveys', 2, '2026-07-13 10:36:49'),
('I get an error when submitting a survey. What should I do?', 'Check your network connection and make sure all required questions are answered. If the issue persists, contact an Admin via email.', 'Issues', 3, '2026-07-13 10:36:49'),
('Why can I not participate in a survey?', 'This can happen if: (1) your account is not yet approved, (2) the survey has closed, (3) you have already submitted this survey.', 'Surveys', 4, '2026-07-13 10:36:49'),
('How do I edit my personal information?', 'Open the "Edit Profile" menu from the navigation bar, update your details and click "Save changes".', 'Account', 5, '2026-07-13 10:36:49'),
('I forgot my password. What now?', 'Please contact an Admin at admin@survey.edu.vn to request a password reset.', 'Account', 6, '2026-07-13 10:36:49'),
('How can I view survey results?', 'After submitting a survey you will see aggregated statistics. Some surveys publish full results once they close.', 'Surveys', 7, '2026-07-13 10:36:49'),
('Can I delete a seminar I logged?', 'Yes. Open the Seminars page, find the entry and click the delete button next to it. Please confirm the deletion in the dialog.', 'Seminars', 8, '2026-07-13 10:36:49'),
('Where can I propose a contest idea?', 'Please share your contest ideas by emailing admin@survey.edu.vn with the subject "Contest Proposal".', 'Contests', 9, '2026-07-13 10:36:49');

-- ============================================================
-- PARTICIPATIONS TABLE (Seminars/Events)
-- ============================================================
CREATE TABLE IF NOT EXISTS participations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    location TEXT,
    participant_count INTEGER DEFAULT 0,
    event_date TEXT,
    description TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO participations (user_id, title, location, participant_count, event_date, description, created_at) VALUES
(2, 'Climate Change and the Next Generation', 'Main Auditorium - University of Technology', 150, '2026-06-15', 'An engaging seminar on the impact of climate change on youth and concrete actions everyone can take. Featured guest speakers from regional environmental NGOs.', '2026-07-13 10:36:49'),
(3, 'Sustainable Living Workshop', 'Room 301 - Science Building', 45, '2026-06-22', 'A hands-on workshop teaching practical sustainable living tips including composting, energy conservation, and zero-waste shopping.', '2026-07-13 10:36:49'),
(4, 'Green Campus Initiative Meeting', 'Conference Room B - Admin Building', 30, '2026-07-01', 'Monthly planning meeting for the university green campus initiative. Discussed upcoming tree planting projects and plastic reduction goals.', '2026-07-13 10:36:49');

-- ============================================================
-- ADMIN CREDENTIALS
-- ============================================================
-- Admin:    admin@survey.edu.vn    / admin123
-- Lecturer: lecturer@survey.edu.vn / lecturer123
-- Student:  student@survey.edu.vn  / student123
