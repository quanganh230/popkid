-- ================================================================
-- GREEN SURVEY — Database Schema
-- sql.js (SQLite-in-browser) initialization script
-- Run automatically by initDB() in src/db/init.js
-- ================================================================

-- ─────────────────────────────────────────────────────────────────
-- TABLE: users
-- All registered accounts: students, staff, and administrators.
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name        TEXT    NOT NULL,
  email            TEXT    NOT NULL UNIQUE,
  password_hash    TEXT    NOT NULL,
  role             TEXT    NOT NULL DEFAULT 'student' CHECK(role IN ('student','staff','admin')),
  student_staff_id TEXT,
  class_name       TEXT,
  major            TEXT,
  enrollment_date  TEXT,
  total_points     INTEGER NOT NULL DEFAULT 0,
  status           TEXT    NOT NULL DEFAULT 'approved' CHECK(status IN ('pending','approved','rejected')),
  created_at       TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Fast lookups
CREATE INDEX IF NOT EXISTS idx_users_email     ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role      ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status    ON users(status);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: surveys
-- Survey definitions created by admin/staff.
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS surveys (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL,
  description TEXT,
  category    TEXT    CHECK(category IN ('Environment','Facilities','Academic','Wellbeing')),
  start_date  TEXT,
  end_date    TEXT,
  is_active   INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
  points      INTEGER NOT NULL DEFAULT 50,
  created_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_surveys_category  ON surveys(category);
CREATE INDEX IF NOT EXISTS idx_surveys_active    ON surveys(is_active);
CREATE INDEX IF NOT EXISTS idx_surveys_creator  ON surveys(created_by);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: questions
-- Questions belonging to a survey. Options stored as JSON string.
-- question_type: 'radio' | 'checkbox' | 'text' | 'textarea'
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS questions (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  survey_id      INTEGER NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
  question_text  TEXT    NOT NULL,
  question_type  TEXT    NOT NULL DEFAULT 'radio' CHECK(question_type IN ('radio','checkbox','text','textarea')),
  options        TEXT    DEFAULT '[]',
  order_num      INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_questions_survey ON questions(survey_id);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: responses
-- One response row per user per survey (prevents duplicate participation).
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS responses (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  survey_id    INTEGER NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
  user_id      INTEGER NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  submitted_at TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE(survey_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_responses_survey ON responses(survey_id);
CREATE INDEX IF NOT EXISTS idx_responses_user   ON responses(user_id);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: answers
-- Individual answers linked to a response + question.
-- answer_text stores the selected option or free-text response.
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS answers (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  response_id  INTEGER NOT NULL REFERENCES responses(id)  ON DELETE CASCADE,
  question_id  INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  answer_text  TEXT    DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_answers_response ON answers(response_id);
CREATE INDEX IF NOT EXISTS idx_answers_question ON answers(question_id);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: contests
-- Competition/submission events with optional winner selection.
-- status: 'upcoming' | 'ongoing' | 'ended'
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contests (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  title                TEXT    NOT NULL,
  description          TEXT,
  start_date           TEXT,
  end_date             TEXT,
  prize                TEXT,
  status               TEXT    NOT NULL DEFAULT 'upcoming' CHECK(status IN ('upcoming','ongoing','ended')),
  created_by           INTEGER REFERENCES users(id) ON DELETE SET NULL,
  winner_id            INTEGER REFERENCES users(id)  ON DELETE SET NULL,
  winner_announcement TEXT,
  created_at           TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_contests_status    ON contests(status);
CREATE INDEX IF NOT EXISTS idx_contests_creator   ON contests(created_by);
CREATE INDEX IF NOT EXISTS idx_contests_winner    ON contests(winner_id);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: contest_participations
-- One row per user per contest submission.
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contest_participations (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  contest_id      INTEGER NOT NULL REFERENCES contests(id)          ON DELETE CASCADE,
  user_id         INTEGER NOT NULL REFERENCES users(id)            ON DELETE CASCADE,
  submission_text TEXT,
  submitted_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE(contest_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_cp_contest ON contest_participations(contest_id);
CREATE INDEX IF NOT EXISTS idx_cp_user    ON contest_participations(user_id);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: faqs
-- Frequently asked questions with optional category grouping.
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS faqs (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  question  TEXT NOT NULL,
  answer    TEXT,
  category  TEXT,
  order_num INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_faqs_order    ON faqs(order_num);
CREATE INDEX IF NOT EXISTS idx_faqs_category  ON faqs(category);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: notifications
-- In-app notifications sent to users.
-- type: 'survey' | 'contest' | 'achievement' | 'system' | 'reward'
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
  title      TEXT    NOT NULL,
  message    TEXT,
  type       TEXT    NOT NULL DEFAULT 'system' CHECK(type IN ('survey','contest','achievement','system','reward')),
  is_read    INTEGER NOT NULL DEFAULT 0 CHECK(is_read IN (0,1)),
  link       TEXT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_notif_user    ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notif_read   ON notifications(is_read);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: achievements
-- Achievement/badge definitions (admin-defined).
-- icon: emoji or icon name string.
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS achievements (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  description TEXT,
  icon        TEXT,
  category    TEXT,
  criteria_type TEXT  NOT NULL CHECK(criteria_type IN ('surveys_completed','contests_joined','points_earned','responses_count','contests_won')),
  criteria_value INTEGER NOT NULL DEFAULT 1,
  points_bonus INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_achievements_criteria ON achievements(criteria_type);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: user_achievements
-- Tracks which achievements a user has unlocked.
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_achievements (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id  INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  unlocked_at     TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_ua_user  ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_ua_achievement ON user_achievements(achievement_id);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: comments
-- User comments/reactions on surveys.
-- parent_id supports threaded replies.
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS comments (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  survey_id    INTEGER NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id    INTEGER REFERENCES comments(id) ON DELETE CASCADE,
  content      TEXT    NOT NULL,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_comments_survey  ON comments(survey_id);
CREATE INDEX IF NOT EXISTS idx_comments_user   ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent ON comments(parent_id);


-- ─────────────────────────────────────────────────────────────────
-- TABLE: activity_logs
-- Audit trail of user actions for analytics & admin tracking.
-- ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action      TEXT    NOT NULL,
  entity_type TEXT,
  entity_id   INTEGER,
  metadata    TEXT,
  ip_address  TEXT,
  user_agent  TEXT,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_logs_user      ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_logs_action    ON activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_logs_entity   ON activity_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_logs_created   ON activity_logs(created_at);
