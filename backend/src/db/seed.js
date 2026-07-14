/**
 * Seed script — populates the database with initial data.
 * Run:  npm run seed
 *
 * Requires the database to already be initialized (run `npm run dev` once first).
 */
import bcrypt from 'bcryptjs';
import { initDB, getDB, saveDB } from './init.js';

const LOG = (...args) => console.log('[seed]', ...args);

async function seed() {
  await initDB();
  const db = getDB();

  // ── Clear existing data (safe to re-run) ──────────────────────
  ['answers','responses','questions','contest_participations','contests','faqs','users']
    .forEach(t => { try { db.run(`DELETE FROM ${t}`); } catch {} });

  // ── Users ─────────────────────────────────────────────────────
  const hashAdmin  = bcrypt.hashSync('admin123', 10);
  const hashStudent = bcrypt.hashSync('student123', 10);

  db.run(`INSERT INTO users (full_name,email,password_hash,role,total_points,status) VALUES (?,?,?,?,?,?)`,
    ['Nguyen Van Minh', 'admin@survey.edu.vn', hashAdmin, 'admin', 0, 'approved']);
  db.run(`INSERT INTO users (full_name,email,password_hash,role,student_staff_id,class_name,major,enrollment_date,total_points,status) VALUES (?,?,?,?,?,?,?,?,?,?)`,
    ['Tran Thu Ha', 'ha.tranthu@student.edu.vn', hashStudent, 'student', 'SV2024001', 'CS-K64', 'Computer Science', '2024-09-01', 250, 'approved']);
  db.run(`INSERT INTO users (full_name,email,password_hash,role,student_staff_id,class_name,major,enrollment_date,total_points,status) VALUES (?,?,?,?,?,?,?,?,?,?)`,
    ['Le Hoang Nam', 'nam.lehoang@student.edu.vn', hashStudent, 'student', 'SV2024002', 'SE-K64', 'Software Engineering', '2024-09-01', 150, 'approved']);
  db.run(`INSERT INTO users (full_name,email,password_hash,role,student_staff_id,major,total_points,status) VALUES (?,?,?,?,?,?,?,?)`,
    ['Pham Thi Lan', 'lan.phamthi@staff.edu.vn', bcrypt.hashSync('staff123', 10), 'staff', 'CB2024001', 'Student Affairs Office', 0, 'approved']);
  db.run(`INSERT INTO users (full_name,email,password_hash,role,student_staff_id,class_name,major,enrollment_date,total_points,status) VALUES (?,?,?,?,?,?,?,?,?,?)`,
    ['Do Minh Tuan', 'tuan.dominh@student.edu.vn', hashStudent, 'student', 'SV2023015', 'CS-K63', 'Computer Science', '2023-09-01', 400, 'approved']);

  LOG('✓ Users created (5)');

  // ── FAQs ─────────────────────────────────────────────────────
  const faqs = [
    { q: 'What is Green Survey?', a: 'Green Survey is a platform for collecting feedback and opinions from students and staff, aimed at improving the quality of education and campus facilities.', cat: 'General' },
    { q: 'How do I participate in a survey?', a: 'Sign in with your student or staff account, select a survey from the list, and answer the questions. Each completed survey awards points to your account.', cat: 'Account' },
    { q: 'What are reward points for?', a: 'Points are accumulated when you complete surveys and participate in contests. Higher scores give you a chance to receive rewards from school programs.', cat: 'Account' },
    { q: 'Can I participate in contests?', a: 'All registered students and staff can join contests. Each contest may have a deadline — please check the end date before submitting your entry.', cat: 'Contests' },
    { q: 'Who can create new surveys?', a: 'Only admin and staff accounts have the permission to create new surveys in the system.', cat: 'Surveys' },
    { q: 'Is my feedback kept confidential?', a: 'Yes. All responses are anonymized at the display level. Administrators only see aggregated data and cannot link responses to specific individuals.', cat: 'General' },
  ];
  faqs.forEach((f, i) => {
    db.run(`INSERT INTO faqs (question,answer,category,order_num) VALUES (?,?,?,?)`,
      [f.q, f.a, f.cat, i]);
  });
  LOG(`✓ FAQs created (${faqs.length})`);

  // ── Surveys ──────────────────────────────────────────────────
  const surveys = [
    {
      title: 'Teaching Quality Survey — Semester 1, 2024-2025',
      desc: 'Rate your satisfaction with teaching methods, learning materials, and instructor support during the past semester.',
      cat: 'Academic', active: 1, points: 75,
      questions: [
        { text: 'How satisfied are you with the teaching methods used by your instructors?', type: 'radio', options: ['Very satisfied','Satisfied','Neutral','Dissatisfied'] },
        { text: 'Are the provided learning materials sufficient and accessible?', type: 'radio', options: ['Strongly agree','Agree','Neutral','Disagree'] },
        { text: 'What improvements would you suggest for teaching quality?', type: 'textarea', options: [] },
      ]
    },
    {
      title: 'Campus Facilities Survey — Main Campus',
      desc: 'Evaluate the condition of classrooms, the library, common areas, and public utilities on campus.',
      cat: 'Facilities', active: 1, points: 50,
      questions: [
        { text: 'Are classrooms equipped with sufficient facilities (projectors, AC, boards)?', type: 'radio', options: ['Excellent','Good','Average','Poor'] },
        { text: 'How well does the library meet your learning needs?', type: 'radio', options: ['Excellent','Good','Average','Poor'] },
        { text: 'What difficulties do you encounter when using campus utilities?', type: 'textarea', options: [] },
      ]
    },
    {
      title: 'Student Affairs Activities Survey',
      desc: 'Gather opinions on extracurricular activities, clubs, events, and support from the Student Affairs Office.',
      cat: 'Wellbeing', active: 1, points: 50,
      questions: [
        { text: 'How often do you participate in school extracurricular activities?', type: 'radio', options: ['Regularly','Sometimes','Rarely','Never'] },
        { text: 'Are activities organized at times that suit your schedule?', type: 'radio', options: ['Very suitable','Suitable','Less suitable','Not suitable'] },
        { text: 'What additional activities would you like the school to organize?', type: 'textarea', options: [] },
      ]
    },
    {
      title: 'Curriculum & Learning Outcomes Survey',
      desc: 'Assess the relevance of the curriculum to current job market demands and career guidance.',
      cat: 'Academic', active: 1, points: 75,
      questions: [
        { text: 'Is the current curriculum relevant to real-world job requirements?', type: 'radio', options: ['Very relevant','Relevant','Needs improvement','Not relevant'] },
        { text: 'Do you feel adequately equipped with soft skills (communication, teamwork, presentation)?', type: 'radio', options: ['Fully equipped','Fairly equipped','Under-equipped','Very under-equipped'] },
        { text: 'Which subjects do you find least useful for your future career? Please explain.', type: 'textarea', options: [] },
      ]
    },
    {
      title: 'Green & Sustainable Campus Survey',
      desc: 'Share your thoughts on the school\'s green initiatives: waste sorting, energy savings, green spaces, and green commuting.',
      cat: 'Environment', active: 1, points: 60,
      questions: [
        { text: 'Do you regularly practice waste sorting at source?', type: 'radio', options: ['Always','Often','Sometimes','Never'] },
        { text: 'How do you rate the school\'s green initiatives (trees, energy savings)?', type: 'radio', options: ['Excellent','Good','Average','Needs improvement'] },
        { text: 'What suggestions do you have to improve the campus green environment?', type: 'textarea', options: [] },
      ]
    },
    {
      title: 'Academic Support Services Survey',
      desc: 'Evaluate the quality of academic support services: self-study rooms, tutoring, academic advising, and skills workshops.',
      cat: 'Academic', active: 0, points: 50,
      questions: [
        { text: 'Which academic support services have you used?', type: 'checkbox', options: ['Self-study room','Tutoring','Academic advising','Skills workshop','None'] },
        { text: 'How would you rate the quality of the service you used?', type: 'radio', options: ['Excellent','Good','Average','Poor'] },
        { text: 'What additional services would you like the school to provide?', type: 'textarea', options: [] },
      ]
    },
  ];

  for (const s of surveys) {
    db.run(`INSERT INTO surveys (title,description,category,start_date,end_date,is_active,points,created_by) VALUES (?,?,?,?,?,?,?,?)`,
      [s.title, s.desc, s.cat, '2024-11-01', '2025-01-31', s.active, s.points, 1]);
    const sid = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
    s.questions.forEach((q, qi) => {
      db.run(`INSERT INTO questions (survey_id,question_text,question_type,options,order_num) VALUES (?,?,?,?,?)`,
        [sid, q.text, q.type, JSON.stringify(q.options), qi]);
    });
  }
  LOG(`✓ Surveys created (${surveys.length})`);

  // ── Sample responses (user 2 answers survey 1) ────────────────
  db.run(`INSERT INTO responses (survey_id,user_id) VALUES (?,?)`, [1, 2]);
  const rid = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
  db.run(`INSERT INTO answers (response_id,question_id,answer_text) VALUES (?,?,?)`, [rid, 1, 'Satisfied']);
  db.run(`INSERT INTO answers (response_id,question_id,answer_text) VALUES (?,?,?)`, [rid, 2, 'Agree']);
  db.run(`INSERT INTO answers (response_id,question_id,answer_text) VALUES (?,?,?)`, [rid, 3, 'Should increase practical sessions, reduce theory']);

  db.run(`INSERT INTO responses (survey_id,user_id) VALUES (?,?)`, [1, 3]);
  db.run(`INSERT INTO responses (survey_id,user_id) VALUES (?,?)`, [2, 2]);
  db.run(`INSERT INTO responses (survey_id,user_id) VALUES (?,?)`, [3, 5]);

  LOG('✓ Sample responses created');

  // ── Contests ─────────────────────────────────────────────────
  const contests = [
    {
      title: 'Green Ideas 2025',
      desc: 'Innovative ideas to improve the campus environment: creative, feasible, and with a positive impact on the community.',
      prize: '1st Prize: 1,000,000 VND + 200 points',
      status: 'ongoing', start: '2025-01-01', end: '2025-03-31',
    },
    {
      title: 'Campus Learning Space Design Contest',
      desc: 'Design a creative learning space within the campus — functional, aesthetic, and environmentally friendly.',
      prize: '1st Prize: 1,500,000 VND + 300 points',
      status: 'upcoming', start: '2025-04-01', end: '2025-06-30',
    },
    {
      title: 'Digital Green Journey',
      desc: 'Share your journey toward a greener lifestyle through articles, videos, or photo essays.',
      prize: '1st Prize: 800,000 VND + 150 points',
      status: 'ended', start: '2024-09-01', end: '2024-12-31',
    },
  ];

  for (const c of contests) {
    db.run(`INSERT INTO contests (title,description,start_date,end_date,prize,status,created_by) VALUES (?,?,?,?,?,?,?)`,
      [c.title, c.desc, c.start, c.end, c.prize, c.status, 1]);
  }

  // Winner for ended contest (user 5 won)
  db.run(`INSERT INTO contest_participations (contest_id,user_id,submission_text) VALUES (?,?,?)`,
    [3, 5, 'I have changed my habits to use reusable items...']);
  db.run(`UPDATE contests SET winner_id=?, winner_announcement=? WHERE id=?`,
    [5, 'Congratulations to Do Minh Tuan — outstanding entry on green living!', 3]);

  // Other participations
  db.run(`INSERT INTO contest_participations (contest_id,user_id,submission_text) VALUES (?,?,?)`,
    [1, 2, 'Initiative to plant trees on campus...']);
  db.run(`INSERT INTO contest_participations (contest_id,user_id,submission_text) VALUES (?,?,?)`,
    [1, 3, 'Reducing plastic waste through paper cup campaign...']);

  LOG(`✓ Contests created (${contests.length})`);

  // ── Achievements ───────────────────────────────────────────────
  const achievements = [
    { name: 'Khảo sát đầu tiên', desc: 'Hoàn thành khảo sát đầu tiên', icon: '📝', cat: 'Surveys', crit_type: 'surveys_completed', crit_val: 1, bonus: 10 },
    { name: 'Người khảo sát chăm chỉ', desc: 'Hoàn thành 5 khảo sát', icon: '📋', cat: 'Surveys', crit_type: 'surveys_completed', crit_val: 5, bonus: 25 },
    { name: 'Chuyên gia khảo sát', desc: 'Hoàn thành 10 khảo sát', icon: '🏆', cat: 'Surveys', crit_type: 'surveys_completed', crit_val: 10, bonus: 50 },
    { name: 'Chiến binh cuộc thi', desc: 'Tham gia 1 cuộc thi', icon: '🎯', cat: 'Contests', crit_type: 'contests_joined', crit_val: 1, bonus: 15 },
    { name: 'Vô địch cuộc thi', desc: 'Chiến thắng 1 cuộc thi', icon: '🥇', cat: 'Contests', crit_type: 'contests_won', crit_val: 1, bonus: 100 },
    { name: 'Điểm vàng', desc: 'Tích lũy 100 điểm', icon: '⭐', cat: 'Points', crit_type: 'points_earned', crit_val: 100, bonus: 20 },
    { name: 'Siêu sao điểm', desc: 'Tích lũy 500 điểm', icon: '🌟', cat: 'Points', crit_type: 'points_earned', crit_val: 500, bonus: 75 },
    { name: 'Bậc thầy điểm', desc: 'Tích lũy 1000 điểm', icon: '💎', cat: 'Points', crit_type: 'points_earned', crit_val: 1000, bonus: 150 },
  ];
  achievements.forEach(a => {
    db.run(`INSERT INTO achievements (name,description,icon,category,criteria_type,criteria_value,points_bonus) VALUES (?,?,?,?,?,?,?)`,
      [a.name, a.desc, a.icon, a.cat, a.crit_type, a.crit_val, a.bonus]);
  });
  LOG(`✓ Achievements created (${achievements.length})`);

  // ── Sample notifications ─────────────────────────────────────
  const notifs = [
    { uid: 2, title: 'Chúc mừng bạn!', msg: 'Bạn đã nhận được 50 điểm khi hoàn thành khảo sát "Campus Facilities Survey"', type: 'survey', link: '/surveys/1' },
    { uid: 2, title: 'Thành tựu mới!', msg: 'Bạn đã mở khóa thành tựu "Khảo sát đầu tiên" +10 điểm thưởng!', type: 'achievement', link: '/achievements' },
    { uid: 3, title: 'Cuộc thi mới', msg: 'Cuộc thi "Green Ideas 2025" đang diễn ra — tham gia ngay!', type: 'contest', link: '/contests' },
    { uid: 1, title: 'Có 15 người tham gia khảo sát', msg: 'Khảo sát "Campus Facilities Survey" đã có 15 lượt tham gia', type: 'system', link: '/admin' },
    { uid: 5, title: 'Chiến thắng!', msg: 'Chúc mừng Do Minh Tuan — bạn đã chiến thắng cuộc thi "Digital Green Journey"', type: 'reward', link: '/contests' },
  ];
  notifs.forEach(n => {
    db.run(`INSERT INTO notifications (user_id,title,message,type,is_read,link) VALUES (?,?,?,?,?,?)`,
      [n.uid, n.title, n.msg, n.type, 0, n.link]);
  });
  LOG(`✓ Notifications created (${notifs.length})`);

  // ── Sample comments ───────────────────────────────────────────
  db.run(`INSERT INTO comments (survey_id,user_id,content) VALUES (?,?,?)`, [1, 2, 'Rất hữu ích! Hy vọng nhà trường sẽ cải thiện theo kết quả khảo sát.']);
  db.run(`INSERT INTO comments (survey_id,user_id,content) VALUES (?,?,?)`, [1, 3, 'Thiết bị trong phòng học cần được bảo trì thường xuyên hơn.']);
  LOG('✓ Comments created');

  // ── Sample activity logs ──────────────────────────────────────
  const logs = [
    { uid: 2, action: 'survey_response', entity_type: 'response', entity_id: 1, meta: JSON.stringify({ survey_id: 1, points: 50 }) },
    { uid: 3, action: 'survey_response', entity_type: 'response', entity_id: 2, meta: JSON.stringify({ survey_id: 2, points: 50 }) },
    { uid: 5, action: 'contest_participate', entity_type: 'contest', entity_id: 3, meta: JSON.stringify({ contest_id: 3 }) },
    { uid: 2, action: 'contest_participate', entity_type: 'contest', entity_id: 1, meta: JSON.stringify({ contest_id: 1 }) },
    { uid: 1, action: 'login', entity_type: 'auth', entity_id: 1, meta: JSON.stringify({ ip: '127.0.0.1' }) },
    { uid: 2, action: 'login', entity_type: 'auth', entity_id: 2, meta: JSON.stringify({ ip: '127.0.0.1' }) },
    { uid: 1, action: 'survey_create', entity_type: 'survey', entity_id: 1, meta: JSON.stringify({ title: 'Campus Facilities Satisfaction Survey' }) },
    { uid: 1, action: 'contest_create', entity_type: 'contest', entity_id: 1, meta: JSON.stringify({ title: 'Green Ideas 2025' }) },
    { uid: 5, action: 'achievement_unlock', entity_type: 'achievement', entity_id: 1, meta: JSON.stringify({ achievement: 'Khảo sát đầu tiên' }) },
  ];
  logs.forEach(l => {
    db.run(`INSERT INTO activity_logs (user_id,action,entity_type,entity_id,metadata) VALUES (?,?,?,?,?)`,
      [l.uid, l.action, l.entity_type, l.entity_id, l.meta]);
  });
  LOG(`✓ Activity logs created (${logs.length})`);

  saveDB();
  LOG('✓ Seed complete — database ready');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
