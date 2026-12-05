CREATE DATABASE IF NOT EXISTS tamkeen_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tamkeen_db;

CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT, `name` varchar(255) NOT NULL, `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL, `role` enum('student','company','admin') DEFAULT 'student',
  `isActive` tinyint(1) NOT NULL DEFAULT 1,
  `resetTokenHash` varchar(64) DEFAULT NULL, `resetTokenExpires` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`), UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `companies` (
  `id` int NOT NULL AUTO_INCREMENT, `userId` int NOT NULL, `companyName` varchar(255) NOT NULL,
  `description` text, `website` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`), UNIQUE KEY `userId` (`userId`),
  CONSTRAINT `fk_companies_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `studentprofiles` (
  `id` int NOT NULL AUTO_INCREMENT, `userId` int NOT NULL, `academicYear` int NOT NULL DEFAULT 1, `major` varchar(10) DEFAULT NULL,
  `bio` text, `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`), UNIQUE KEY `userId` (`userId`),
  CONSTRAINT `fk_studentprofiles_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `skills` (
  `id` int NOT NULL AUTO_INCREMENT, `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`), UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `student_skills` (
  `id` int NOT NULL AUTO_INCREMENT, `student_id` int NOT NULL, `skill_id` int NOT NULL,
  PRIMARY KEY (`id`), UNIQUE KEY `uq_student_skill` (`student_id`,`skill_id`), KEY `skill_id` (`skill_id`),
  CONSTRAINT `fk_studentskills_student` FOREIGN KEY (`student_id`) REFERENCES `studentprofiles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_studentskills_skill` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `opportunities` (
  `id` int NOT NULL AUTO_INCREMENT, `companyId` int NOT NULL, `title` varchar(255) NOT NULL,
  `description` text, `requiredCount` int DEFAULT 1, `status` enum('open','closed') DEFAULT 'open',
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`), KEY `companyId` (`companyId`), KEY `status` (`status`),
  CONSTRAINT `fk_opportunities_company` FOREIGN KEY (`companyId`) REFERENCES `companies` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `opportunity_skills` (
  `id` int NOT NULL AUTO_INCREMENT, `opportunity_id` int NOT NULL, `skill_id` int NOT NULL,
  PRIMARY KEY (`id`), UNIQUE KEY `uq_opportunity_skill` (`opportunity_id`,`skill_id`), KEY `skill_id` (`skill_id`),
  CONSTRAINT `fk_oppskills_opportunity` FOREIGN KEY (`opportunity_id`) REFERENCES `opportunities` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_oppskills_skill` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `applications` (
  `id` int NOT NULL AUTO_INCREMENT, `opportunityId` int NOT NULL, `studentId` int NOT NULL,
  `matchScore` decimal(5,2) DEFAULT 0.00, `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`), UNIQUE KEY `uq_opportunity_student` (`opportunityId`,`studentId`),
  KEY `studentId` (`studentId`), KEY `status` (`status`),
  CONSTRAINT `fk_applications_opportunity` FOREIGN KEY (`opportunityId`) REFERENCES `opportunities` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_applications_student` FOREIGN KEY (`studentId`) REFERENCES `studentprofiles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `guidancerecommendations` (
  `id` int NOT NULL AUTO_INCREMENT, `studentId` int NOT NULL, `academicYear` int NOT NULL,
  `recommendedSkills` json DEFAULT NULL, `resources` json DEFAULT NULL,
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`), KEY `studentId` (`studentId`),
  CONSTRAINT `fk_guidance_student` FOREIGN KEY (`studentId`) REFERENCES `studentprofiles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `level_requirements` (
  `id` int NOT NULL AUTO_INCREMENT, `major` varchar(10) NOT NULL, `academicYear` int NOT NULL, `skill_id` int NOT NULL,
  PRIMARY KEY (`id`), UNIQUE KEY `uq_major_level_skill` (`major`,`academicYear`,`skill_id`), KEY `skill_id` (`skill_id`),
  CONSTRAINT `fk_levelreq_skill` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `learning_resources` (
  `id` int NOT NULL AUTO_INCREMENT, `skill_id` int NOT NULL, `title` varchar(255) NOT NULL,
  `url` varchar(500) NOT NULL, `provider` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`id`), KEY `skill_id` (`skill_id`),
  CONSTRAINT `fk_resources_skill` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` int NOT NULL AUTO_INCREMENT, `userId` int NOT NULL, `message` varchar(500) NOT NULL,
  `link` varchar(255) DEFAULT NULL, `isRead` tinyint(1) NOT NULL DEFAULT 0,
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`), KEY `idx_user_read` (`userId`,`isRead`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
