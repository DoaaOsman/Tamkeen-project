-- seed.sql — بيانات وهمية لعرض النظام (تمكين / tamkeen_db)
-- كلمة المرور لكل الحسابات: Password123
USE tamkeen_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE notifications;
TRUNCATE TABLE guidancerecommendations;
TRUNCATE TABLE learning_resources;
TRUNCATE TABLE level_requirements;
TRUNCATE TABLE applications;
TRUNCATE TABLE opportunity_skills;
TRUNCATE TABLE opportunities;
TRUNCATE TABLE student_skills;
TRUNCATE TABLE skills;
TRUNCATE TABLE studentprofiles;
TRUNCATE TABLE companies;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO users (id, name, email, password, role) VALUES
(1, 'مدير النظام',      'admin@tamkeen.com',      '$2a$10$Ga7TsJ9SFixET84d9sMIQ.7hRtGWod3EaRwTbwtarMcC5oMycMi52', 'admin'),
(2, 'أحمد الطيب',        'hr@techsudan.com',       '$2a$10$Ga7TsJ9SFixET84d9sMIQ.7hRtGWod3EaRwTbwtarMcC5oMycMi52', 'company'),
(3, 'سارة إبراهيم',      'jobs@digitalhub.com',    '$2a$10$Ga7TsJ9SFixET84d9sMIQ.7hRtGWod3EaRwTbwtarMcC5oMycMi52', 'company'),
(4, 'دعاء عثمان',        'doaa@tamkeen.com',       '$2a$10$Ga7TsJ9SFixET84d9sMIQ.7hRtGWod3EaRwTbwtarMcC5oMycMi52', 'student'),
(5, 'مودة محمد',         'mawadda@tamkeen.com',    '$2a$10$Ga7TsJ9SFixET84d9sMIQ.7hRtGWod3EaRwTbwtarMcC5oMycMi52', 'student'),
(6, 'أمل بلال',          'amal@tamkeen.com',       '$2a$10$Ga7TsJ9SFixET84d9sMIQ.7hRtGWod3EaRwTbwtarMcC5oMycMi52', 'student'),
(7, 'مآب محمد',          'maab@tamkeen.com',       '$2a$10$Ga7TsJ9SFixET84d9sMIQ.7hRtGWod3EaRwTbwtarMcC5oMycMi52', 'student');

INSERT INTO companies (id, userId, companyName, description, website) VALUES
(1, 2, 'شركة تِك سودان',   'شركة تطوير برمجيات متخصصة في تطبيقات الويب.', 'https://techsudan.example.com'),
(2, 3, 'دجيتال هَب',       'شركة حلول رقمية للشركات الناشئة.',           'https://digitalhub.example.com');

INSERT INTO studentprofiles (id, userId, academicYear, major, bio) VALUES
(1, 4, 2, 'se', 'طالبة هندسة برمجيات، مهتمة بتطوير الواجهات الأمامية.'),
(2, 5, 3, 'se', 'طالبة مهتمة بتطوير الخوادم وقواعد البيانات.'),
(3, 6, 1, 'se', 'طالبة في بداية مسيرتها الدراسية، شغوفة بالبرمجة.'),
(4, 7, 3, 'se', 'طالبة مهتمة بتصميم واجهات المستخدم وتجربة المستخدم.');

INSERT INTO skills (id, name) VALUES
(1,'Vue.js'),(2,'Tailwind'),(3,'Git'),(4,'JavaScript'),(5,'Node.js'),(6,'Express.js'),
(7,'MySQL'),(8,'HTML'),(9,'CSS'),(10,'REST API Design'),(11,'Docker'),(12,'TypeScript');

INSERT INTO student_skills (student_id, skill_id) VALUES
(1,1),(1,2),(1,3),(1,4),
(2,5),(2,6),(2,7),(2,4),
(3,8),(3,9),(3,4),
(4,8),(4,9),(4,1);

INSERT INTO opportunities (id, companyId, title, description, requiredCount, status) VALUES
(1,1,'مطور واجهات متدرب','تدريب لمدة 3 أشهر على بناء واجهات Vue.js متجاوبة.',2,'open'),
(2,1,'مطور Full Stack','وظيفة دوام كامل لتطوير المنتج بالكامل (Vue + Node).',1,'open'),
(3,2,'مطور الخادم (باك إند)','بناء وصيانة واجهات API باستخدام Express و MySQL.',1,'open');

INSERT INTO opportunity_skills (opportunity_id, skill_id) VALUES
(1,1),(1,2),(1,3),
(2,1),(2,5),(2,7),
(3,5),(3,6),(3,7);

INSERT INTO applications (opportunityId, studentId, matchScore, status) VALUES
(1,1,100.00,'pending'),
(2,1,67.00,'pending'),
(3,2,100.00,'approved'),
(1,3,0.00,'rejected');

-- متطلبات هندسة البرمجيات (بقية التخصصات تُحدَّد من لوحة الإدارة)
INSERT INTO level_requirements (major, academicYear, skill_id) VALUES
('se',1,8),('se',1,9),('se',1,4),('se',1,3),
('se',2,1),('se',2,2),('se',2,3),('se',2,4),('se',2,10),
('se',3,5),('se',3,6),('se',3,7),('se',3,10),('se',3,11),
('se',4,12),('se',4,11),('se',4,10),('se',4,7),('se',4,5);

INSERT INTO learning_resources (skill_id, title, url, provider) VALUES
(1,'دليل Vue.js الرسمي','https://vuejs.org/guide/introduction.html','Vue.js Docs'),
(2,'Tailwind CSS من الصفر','https://tailwindcss.com/docs','Tailwind Docs'),
(6,'دليل Express.js','https://expressjs.com/en/guide/routing.html','Express Docs'),
(10,'أساسيات تصميم REST API','https://restfulapi.net/','RESTfulAPI.net'),
(11,'البدء مع Docker','https://docs.docker.com/get-started/','Docker Docs'),
(12,'كتاب TypeScript الرسمي','https://www.typescriptlang.org/docs/handbook/intro.html','TypeScript Docs'),
(7,'دورة MySQL للمبتدئين','https://dev.mysql.com/doc/mysql-tutorial-excerpt/8.0/en/','MySQL Docs');
