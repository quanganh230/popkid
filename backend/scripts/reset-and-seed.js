/**
 * Full reset + seed script.
 * Run: node scripts/reset-and-seed.js
 */
import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH   = path.join(__dirname, '../data/survey.db');
const SCHEMA_SQL = path.join(__dirname, '../data/schema.sql');

async function run() {
  // 1. Remove existing DB
  if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
    console.log('[reset] Deleted existing DB');
  }

  // 2. Init new DB
  const SQL = await initSqlJs();
  const db = new SQL.Database();

  // 3. Run schema
  if (fs.existsSync(SCHEMA_SQL)) {
    const sql = fs.readFileSync(SCHEMA_SQL, 'utf-8');
    const statements = sql.split(/;[\r\n]+/).map(s => s.trim()).filter(Boolean);
    for (const stmt of statements) {
      try { db.run(stmt); } catch (e) { console.error('[schema error]', e.message, stmt.slice(0, 60)); }
    }
    console.log('[reset] Schema applied');
  }

  // 4. Seed data
  const hashAdmin  = bcrypt.hashSync('admin123', 10);
  const hashStudent = bcrypt.hashSync('student123', 10);
  const hashStaff  = bcrypt.hashSync('staff123', 10);

  // Users
  const users = [
    ['Nguyen Van Minh', 'admin@survey.edu.vn', hashAdmin, 'admin', null, null, null, null, 0, 'approved'],
    ['Tran Thu Ha', 'ha.tranthu@student.edu.vn', hashStudent, 'student', 'SV2024001', 'CS-K64', 'Computer Science', '2024-09-01', 250, 'approved'],
    ['Le Hoang Nam', 'nam.lehoang@student.edu.vn', hashStudent, 'student', 'SV2024002', 'SE-K64', 'Software Engineering', '2024-09-01', 150, 'approved'],
    ['Pham Thi Lan', 'lan.phamthi@staff.edu.vn', hashStaff, 'staff', 'CB2024001', null, 'Student Affairs Office', '2020-01-15', 0, 'approved'],
    ['Do Minh Tuan', 'tuan.dominh@student.edu.vn', hashStudent, 'student', 'SV2023015', 'CS-K63', 'Computer Science', '2023-09-01', 400, 'approved'],
  ];
  users.forEach(u => db.run(
    `INSERT INTO users (full_name,email,password_hash,role,student_staff_id,class_name,major,enrollment_date,total_points,status) VALUES (?,?,?,?,?,?,?,?,?,?)`, u));
  console.log('[seed] Users created (5)');

  // FAQs
  const faqs = [
    ['What is Green Survey?', 'Green Survey is a platform for collecting feedback and opinions from students and staff, aimed at improving the quality of education and campus facilities.', 'General', 0],
    ['How do I participate in a survey?', 'Sign in with your student or staff account, select a survey from the list, and answer the questions. Each completed survey awards points to your account.', 'Account', 1],
    ['What are reward points for?', 'Points are accumulated when you complete surveys and participate in contests. Higher scores give you a chance to receive rewards from school programs.', 'Account', 2],
    ['Can I participate in contests?', 'All registered students and staff can join contests. Each contest may have a deadline — please check the end date before submitting your entry.', 'Contests', 3],
    ['Who can create new surveys?', 'Only admin and staff accounts have the permission to create new surveys in the system.', 'Surveys', 4],
    ['Is my feedback kept confidential?', 'Yes. All responses are anonymized at the display level. Administrators only see aggregated data and cannot link responses to specific individuals.', 'General', 5],
  ];
  faqs.forEach(f => db.run(`INSERT INTO faqs (question,answer,category,order_num) VALUES (?,?,?,?)`, f));
  console.log(`[seed] FAQs created (${faqs.length})`);

  // Surveys + Questions
  const surveys = [
    { title: 'Teaching Quality Survey — Semester 1, 2024-2025', desc: 'Rate your satisfaction with teaching methods, learning materials, and instructor support during the past semester.', cat: 'Academic', active: 1, points: 75,
      questions: [
        { text: 'How satisfied are you with the teaching methods used by your instructors?', type: 'radio', options: ['Very satisfied','Satisfied','Neutral','Dissatisfied'] },
        { text: 'Are the provided learning materials sufficient and accessible?', type: 'radio', options: ['Strongly agree','Agree','Neutral','Disagree'] },
        { text: 'What improvements would you suggest for teaching quality?', type: 'textarea', options: [] },
      ]
    },
    { title: 'Campus Facilities Survey — Main Campus', desc: 'Evaluate the condition of classrooms, the library, common areas, and public utilities on campus.', cat: 'Facilities', active: 1, points: 50,
      questions: [
        { text: 'Are classrooms equipped with sufficient facilities (projectors, AC, boards)?', type: 'radio', options: ['Excellent','Good','Average','Poor'] },
        { text: 'How well does the library meet your learning needs?', type: 'radio', options: ['Excellent','Good','Average','Poor'] },
        { text: 'What difficulties do you encounter when using campus utilities?', type: 'textarea', options: [] },
      ]
    },
    { title: 'Student Affairs Activities Survey', desc: 'Gather opinions on extracurricular activities, clubs, events, and support from the Student Affairs Office.', cat: 'Wellbeing', active: 1, points: 50,
      questions: [
        { text: 'How often do you participate in school extracurricular activities?', type: 'radio', options: ['Regularly','Sometimes','Rarely','Never'] },
        { text: 'Are activities organized at times that suit your schedule?', type: 'radio', options: ['Very suitable','Suitable','Less suitable','Not suitable'] },
        { text: 'What additional activities would you like the school to organize?', type: 'textarea', options: [] },
      ]
    },
    { title: 'Curriculum & Learning Outcomes Survey', desc: 'Assess the relevance of the curriculum to current job market demands and career guidance.', cat: 'Academic', active: 1, points: 75,
      questions: [
        { text: 'Is the current curriculum relevant to real-world job requirements?', type: 'radio', options: ['Very relevant','Relevant','Needs improvement','Not relevant'] },
        { text: 'Do you feel adequately equipped with soft skills?', type: 'radio', options: ['Fully equipped','Fairly equipped','Under-equipped','Very under-equipped'] },
        { text: 'Which subjects do you find least useful for your future career?', type: 'textarea', options: [] },
      ]
    },
    { title: 'Green & Sustainable Campus Survey', desc: "Share your thoughts on the school's green initiatives: waste sorting, energy savings, green spaces, and green commuting.", cat: 'Environment', active: 1, points: 60,
      questions: [
        { text: 'Do you regularly practice waste sorting at source?', type: 'radio', options: ['Always','Often','Sometimes','Never'] },
        { text: "How do you rate the school's green initiatives?", type: 'radio', options: ['Excellent','Good','Average','Needs improvement'] },
        { text: 'What suggestions do you have to improve the campus green environment?', type: 'textarea', options: [] },
      ]
    },
    { title: 'Academic Support Services Survey', desc: 'Evaluate the quality of academic support services: self-study rooms, tutoring, academic advising, and skills workshops.', cat: 'Academic', active: 0, points: 50,
      questions: [
        { text: 'Which academic support services have you used?', type: 'checkbox', options: ['Self-study room','Tutoring','Academic advising','Skills workshop','None'] },
        { text: 'How would you rate the quality of the service you used?', type: 'radio', options: ['Excellent','Good','Average','Poor'] },
        { text: 'What additional services would you like the school to provide?', type: 'textarea', options: [] },
      ]
    },
  ];
  surveys.forEach(s => {
    db.run(`INSERT INTO surveys (title,description,category,start_date,end_date,is_active,points,created_by) VALUES (?,?,?,?,?,?,?,?)`,
      [s.title, s.desc, s.cat, '2024-11-01', '2025-01-31', s.active, s.points, 1]);
    const sid = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
    s.questions.forEach((q, qi) => {
      db.run(`INSERT INTO questions (survey_id,question_text,question_type,options,order_num) VALUES (?,?,?,?,?)`,
        [sid, q.text, q.type, JSON.stringify(q.options), qi]);
    });
  });
  console.log(`[seed] Surveys created (${surveys.length})`);

  // Responses
  db.run(`INSERT INTO responses (survey_id,user_id) VALUES (?,?)`, [1, 2]);
  let rid = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
  db.run(`INSERT INTO answers (response_id,question_id,answer_text) VALUES (?,?,?)`, [rid, 1, 'Satisfied']);
  db.run(`INSERT INTO answers (response_id,question_id,answer_text) VALUES (?,?,?)`, [rid, 2, 'Agree']);
  db.run(`INSERT INTO answers (response_id,question_id,answer_text) VALUES (?,?,?)`, [rid, 3, 'Should increase practical sessions, reduce theory']);
  db.run(`INSERT INTO responses (survey_id,user_id) VALUES (?,?)`, [1, 3]);
  db.run(`INSERT INTO responses (survey_id,user_id) VALUES (?,?)`, [2, 2]);
  db.run(`INSERT INTO responses (survey_id,user_id) VALUES (?,?)`, [3, 5]);
  console.log('[seed] Sample responses created');

  // Contests
  const contests = [
    ['Green Ideas 2025', 'Innovative ideas to improve the campus environment: creative, feasible, and with a positive impact on the community.', '2025-01-01', '2025-03-31', '1st Prize: 1,000,000 VND + 200 points', 'ongoing'],
    ['Campus Learning Space Design Contest', 'Design a creative learning space within the campus — functional, aesthetic, and environmentally friendly.', '2025-04-01', '2025-06-30', '1st Prize: 1,500,000 VND + 300 points', 'upcoming'],
    ['Digital Green Journey', 'Share your journey toward a greener lifestyle through articles, videos, or photo essays.', '2024-09-01', '2024-12-31', '1st Prize: 800,000 VND + 150 points', 'ended'],
  ];
  contests.forEach(c => db.run(
    `INSERT INTO contests (title,description,start_date,end_date,prize,status,created_by) VALUES (?,?,?,?,?,?,1)`, c));

  db.run(`INSERT INTO contest_participations (contest_id,user_id,submission_text) VALUES (?,?,?)`,
    [3, 5, 'I have changed my habits to use reusable items...']);
  db.run(`UPDATE contests SET winner_id=?, winner_announcement=? WHERE id=?`,
    [5, 'Congratulations to Do Minh Tuan — outstanding entry on green living!', 3]);
  db.run(`INSERT INTO contest_participations (contest_id,user_id,submission_text) VALUES (?,?,?)`,
    [1, 2, 'Initiative to plant trees on campus...']);
  db.run(`INSERT INTO contest_participations (contest_id,user_id,submission_text) VALUES (?,?,?)`,
    [1, 3, 'Reducing plastic waste through paper cup campaign...']);
  console.log(`[seed] Contests created (${contests.length})`);

  // Achievements
  const achievements = [
    ['Khảo sát đầu tiên', 'Hoàn thành khảo sát đầu tiên', '📝', 'Surveys', 'surveys_completed', 1, 10],
    ['Người khảo sát chăm chỉ', 'Hoàn thành 5 khảo sát', '📋', 'Surveys', 'surveys_completed', 5, 25],
    ['Chuyên gia khảo sát', 'Hoàn thành 10 khảo sát', '🏆', 'Surveys', 'surveys_completed', 10, 50],
    ['Chiến binh cuộc thi', 'Tham gia 1 cuộc thi', '🎯', 'Contests', 'contests_joined', 1, 15],
    ['Vô địch cuộc thi', 'Chiến thắng 1 cuộc thi', '🥇', 'Contests', 'contests_won', 1, 100],
    ['Điểm vàng', 'Tích lũy 100 điểm', '⭐', 'Points', 'points_earned', 100, 20],
    ['Siêu sao điểm', 'Tích lũy 500 điểm', '🌟', 'Points', 'points_earned', 500, 75],
    ['Bậc thầy điểm', 'Tích lũy 1000 điểm', '💎', 'Points', 'points_earned', 1000, 150],
  ];
  achievements.forEach(a => db.run(
    `INSERT INTO achievements (name,description,icon,category,criteria_type,criteria_value,points_bonus) VALUES (?,?,?,?,?,?,?)`, a));
  console.log(`[seed] Achievements created (${achievements.length})`);

  // User achievements (unlock some for existing users)
  db.run(`INSERT INTO user_achievements (user_id,achievement_id) VALUES (?,?)`, [2, 1]);
  db.run(`INSERT INTO user_achievements (user_id,achievement_id) VALUES (?,?)`, [5, 1]);
  db.run(`INSERT INTO user_achievements (user_id,achievement_id) VALUES (?,?)`, [5, 5]);
  console.log('[seed] User achievements unlocked');

  // Notifications
  const notifs = [
    [2, 'Chúc mừng bạn!', 'Bạn đã nhận được 50 điểm khi hoàn thành khảo sát "Campus Facilities Survey"', 'survey', 0, '/surveys/2'],
    [2, 'Thành tựu mới!', 'Bạn đã mở khóa thành tựu "Khảo sát đầu tiên" — +10 điểm thưởng!', 'achievement', 0, '/achievements'],
    [3, 'Cuộc thi mới', 'Cuộc thi "Green Ideas 2025" đang diễn ra — tham gia ngay!', 'contest', 0, '/contests'],
    [1, 'Có 15 người tham gia khảo sát', 'Khảo sát "Campus Facilities Survey" đã có 15 lượt tham gia', 'system', 0, '/admin'],
    [5, 'Chiến thắng!', 'Chúc mừng Do Minh Tuan — bạn đã chiến thắng cuộc thi "Digital Green Journey"', 'reward', 0, '/contests'],
  ];
  notifs.forEach(n => db.run(
    `INSERT INTO notifications (user_id,title,message,type,is_read,link) VALUES (?,?,?,?,?,?)`, n));
  console.log(`[seed] Notifications created (${notifs.length})`);

  // Comments
  db.run(`INSERT INTO comments (survey_id,user_id,content) VALUES (?,?,?)`,
    [1, 2, 'Rất hữu ích! Hy vọng nhà trường sẽ cải thiện theo kết quả khảo sát.']);
  db.run(`INSERT INTO comments (survey_id,user_id,content) VALUES (?,?,?)`,
    [1, 3, 'Thiết bị trong phòng học cần được bảo trì thường xuyên hơn.']);
  console.log('[seed] Comments created');

  // Activity logs
  const logs = [
    [2, 'survey_response', 'response', 1, JSON.stringify({ survey_id: 1, points: 50 })],
    [3, 'survey_response', 'response', 2, JSON.stringify({ survey_id: 2, points: 50 })],
    [5, 'contest_participate', 'contest', 3, JSON.stringify({ contest_id: 3 })],
    [2, 'contest_participate', 'contest', 1, JSON.stringify({ contest_id: 1 })],
    [1, 'login', 'auth', 1, JSON.stringify({ ip: '127.0.0.1' })],
    [2, 'login', 'auth', 2, JSON.stringify({ ip: '127.0.0.1' })],
    [1, 'survey_create', 'survey', 1, JSON.stringify({ title: 'Campus Facilities Survey' })],
    [1, 'contest_create', 'contest', 1, JSON.stringify({ title: 'Green Ideas 2025' })],
    [5, 'achievement_unlock', 'achievement', 1, JSON.stringify({ achievement: 'Khảo sát đầu tiên' })],
  ];
  logs.forEach(l => db.run(
    `INSERT INTO activity_logs (user_id,action,entity_type,entity_id,metadata) VALUES (?,?,?,?,?)`, l));
  console.log(`[seed] Activity logs created (${logs.length})`);

  // 5. Save to file
  const data = Buffer.from(db.export());
  fs.writeFileSync(DB_PATH, data);
  console.log('\n✓ Database reset + seed complete!');
  console.log(`  DB file: ${DB_PATH}`);
}

run().catch(err => { console.error(err); process.exit(1); });
