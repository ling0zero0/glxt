-- MySQL dump 10.13  Distrib 8.4.9, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: teacher_attendance
-- ------------------------------------------------------
-- Server version	8.4.9

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `teacher_attendance`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `teacher_attendance` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `teacher_attendance`;

--
-- Table structure for table `approvalrecord`
--

DROP TABLE IF EXISTS `approvalrecord`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `approvalrecord` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `requestType` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `requestId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `approverId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `decision` enum('APPROVED','REJECTED') COLLATE utf8mb4_unicode_ci NOT NULL,
  `comment` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `ApprovalRecord_requestType_requestId_createdAt_idx` (`requestType`,`requestId`,`createdAt`),
  KEY `ApprovalRecord_approverId_createdAt_idx` (`approverId`,`createdAt`),
  CONSTRAINT `ApprovalRecord_approverId_fkey` FOREIGN KEY (`approverId`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `approvalrecord`
--

LOCK TABLES `approvalrecord` WRITE;
/*!40000 ALTER TABLE `approvalrecord` DISABLE KEYS */;
INSERT INTO `approvalrecord` VALUES ('cmsa6cvqc00059x4cw2z1s7h7','LEAVE','cmsa6cvpo00039x4cbkqnt2il','cmsa522ew00069xg0uaut96rp','APPROVED','????','2026-08-01 09:34:15.972'),('cmsa6cvrq000d9x4chfrbe2pa','CORRECTION','cmsa6cvrh000b9x4cssdr7wld','cmsa522ew00069xg0uaut96rp','APPROVED','??????','2026-08-01 09:34:16.022'),('cmsa73ha000039xfoegbbi1vp','LEAVE','cmsa73h9p00019xfocgkf1p6c','cmsa522ew00069xg0uaut96rp','REJECTED','?????????','2026-08-01 09:54:56.952'),('cmsa7ux0z000f9xkgfwdzifq6','LEAVE','cmsa7uwzz000a9xkgao91hzzc','cmsa522ew00069xg0uaut96rp','APPROVED','?????','2026-08-01 10:16:17.075');
/*!40000 ALTER TABLE `approvalrecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendancedaysummary`
--

DROP TABLE IF EXISTS `attendancedaysummary`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendancedaysummary` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `attendanceDate` date NOT NULL,
  `status` enum('NORMAL','LATE','EARLY_LEAVE','LATE_AND_EARLY','MISSING','LEAVE','BUSINESS_TRIP','ABSENT','REST_DAY') COLLATE utf8mb4_unicode_ci NOT NULL,
  `checkInAt` datetime(3) DEFAULT NULL,
  `checkOutAt` datetime(3) DEFAULT NULL,
  `lateMinutes` int NOT NULL DEFAULT '0',
  `earlyLeaveMinutes` int NOT NULL DEFAULT '0',
  `note` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `AttendanceDaySummary_userId_attendanceDate_key` (`userId`,`attendanceDate`),
  KEY `AttendanceDaySummary_attendanceDate_status_idx` (`attendanceDate`,`status`),
  CONSTRAINT `AttendanceDaySummary_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendancedaysummary`
--

LOCK TABLES `attendancedaysummary` WRITE;
/*!40000 ALTER TABLE `attendancedaysummary` DISABLE KEYS */;
INSERT INTO `attendancedaysummary` VALUES ('cmsa5if3w00049xk8o8eguryp','cmsa523t500029x1s0nho6rkn','2026-08-01','LATE_AND_EARLY','2026-08-01 09:10:34.739','2026-08-01 09:10:34.763',1025,404,NULL,'2026-08-01 09:10:34.748','2026-08-01 09:10:34.770'),('cmsa5m3zh00069x0crfar0mbs','cmsa5m3s300029x0chst6fpcm','2026-08-01','NORMAL','2026-08-01 09:13:26.944','2026-08-01 09:13:26.963',0,0,NULL,'2026-08-01 09:13:26.958','2026-08-01 09:13:26.971'),('cmsa6cvqw00079x4ct06j08jy','cmsa6cvhl00019x4cs159f0y9','2026-08-10','LEAVE',NULL,NULL,0,0,'已审批请假：??','2026-08-01 09:34:15.993','2026-08-01 09:34:15.993'),('cmsa6cvr700099x4ce8qcgrwj','cmsa6cvhl00019x4cs159f0y9','2026-08-11','LEAVE',NULL,NULL,0,0,'已审批请假：??','2026-08-01 09:34:16.003','2026-08-01 09:34:16.003'),('cmsa6cvry000f9x4cfbcsa35p','cmsa6cvhl00019x4cs159f0y9','2026-08-13','NORMAL','2026-08-13 09:12:00.000','2026-08-13 09:16:00.000',0,0,'已审批补卡','2026-08-01 09:34:16.030','2026-08-01 09:34:16.030'),('cmsa7ux18000h9xkgmqnde1l8','cmsa6cvhl00019x4cs159f0y9','2026-08-27','LEAVE',NULL,NULL,0,0,'已审批请假：??','2026-08-01 10:16:17.085','2026-08-01 10:16:17.085'),('cmsa80bxn008x9xkgx9gcnxx8','cmsa80bhq000k9xkg38yxal8q','2026-08-01','MISSING','2026-08-01 10:20:29.462',NULL,0,0,NULL,'2026-08-01 10:20:29.676','2026-08-01 10:20:29.838');
/*!40000 ALTER TABLE `attendancedaysummary` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendancelocation`
--

DROP TABLE IF EXISTS `attendancelocation`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendancelocation` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `latitude` decimal(10,7) NOT NULL,
  `longitude` decimal(10,7) NOT NULL,
  `radiusMeters` int NOT NULL DEFAULT '100',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendancelocation`
--

LOCK TABLES `attendancelocation` WRITE;
/*!40000 ALTER TABLE `attendancelocation` DISABLE KEYS */;
/*!40000 ALTER TABLE `attendancelocation` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendanceperiodlock`
--

DROP TABLE IF EXISTS `attendanceperiodlock`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendanceperiodlock` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `periodMonth` date NOT NULL,
  `isLocked` tinyint(1) NOT NULL DEFAULT '1',
  `lockedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `lockedById` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `unlockedAt` datetime(3) DEFAULT NULL,
  `unlockedById` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `AttendancePeriodLock_periodMonth_key` (`periodMonth`),
  KEY `AttendancePeriodLock_periodMonth_isLocked_idx` (`periodMonth`,`isLocked`),
  KEY `AttendancePeriodLock_lockedById_fkey` (`lockedById`),
  KEY `AttendancePeriodLock_unlockedById_fkey` (`unlockedById`),
  CONSTRAINT `AttendancePeriodLock_lockedById_fkey` FOREIGN KEY (`lockedById`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `AttendancePeriodLock_unlockedById_fkey` FOREIGN KEY (`unlockedById`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendanceperiodlock`
--

LOCK TABLES `attendanceperiodlock` WRITE;
/*!40000 ALTER TABLE `attendanceperiodlock` DISABLE KEYS */;
INSERT INTO `attendanceperiodlock` VALUES ('cmsa7o0wg00029xkg2eyhdsc8','2026-08-01',0,'2026-08-01 10:16:17.045','cmsa522ew00069xg0uaut96rp','2026-08-01 10:16:17.066','cmsa522ew00069xg0uaut96rp','2026-08-01 10:10:55.504','2026-08-01 10:16:17.067');
/*!40000 ALTER TABLE `attendanceperiodlock` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendancerule`
--

DROP TABLE IF EXISTS `attendancerule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendancerule` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `workStartTime` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `workEndTime` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `graceMinutes` int NOT NULL DEFAULT '0',
  `earliestInTime` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `latestOutTime` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `effectiveFrom` datetime(3) NOT NULL,
  `effectiveTo` datetime(3) DEFAULT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `locationId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `workDays` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '1,2,3,4,5',
  PRIMARY KEY (`id`),
  KEY `AttendanceRule_effectiveFrom_effectiveTo_isActive_idx` (`effectiveFrom`,`effectiveTo`,`isActive`),
  KEY `AttendanceRule_locationId_fkey` (`locationId`),
  CONSTRAINT `AttendanceRule_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `attendancelocation` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendancerule`
--

LOCK TABLES `attendancerule` WRITE;
/*!40000 ALTER TABLE `attendancerule` DISABLE KEYS */;
INSERT INTO `attendancerule` VALUES ('cmsa5iew100009xk87pcqxx2z','????????','00:00','23:59',5,'00:00','23:59','2026-07-31 16:00:00.000',NULL,0,'2026-08-01 09:10:34.466','2026-08-01 09:12:15.084',NULL,'1,2,3,4,5,6,7'),('cmsa5m3kp00009x0csyq5pxs3','??????????','00:00','23:59',0,'00:00','23:59','2026-07-31 16:00:00.000',NULL,1,'2026-08-01 09:13:26.426','2026-08-01 10:20:28.858',NULL,'1,2,3,4,5,6,7');
/*!40000 ALTER TABLE `attendancerule` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auditlog`
--

DROP TABLE IF EXISTS `auditlog`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auditlog` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `actorId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `action` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `resourceId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `detail` json DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `AuditLog_resource_resourceId_idx` (`resource`,`resourceId`),
  KEY `AuditLog_actorId_createdAt_idx` (`actorId`,`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auditlog`
--

LOCK TABLES `auditlog` WRITE;
/*!40000 ALTER TABLE `auditlog` DISABLE KEYS */;
INSERT INTO `auditlog` VALUES ('cmsa7o0u400009xkgiachd1au','cmsa522ew00069xg0uaut96rp','EXPORT','MONTHLY_REPORT','2026-08','{\"format\": \"csv\", \"rowCount\": 4}','2026-08-01 10:10:55.420'),('cmsa7o0wi00039xkglyv3brwn','cmsa522ew00069xg0uaut96rp','LOCK','ATTENDANCE_PERIOD','cmsa7o0wg00029xkg2eyhdsc8','{\"month\": \"2026-08\"}','2026-08-01 10:10:55.506'),('cmsa7o13b00049xkgmp9a0xzn','cmsa522ew00069xg0uaut96rp','UNLOCK','ATTENDANCE_PERIOD','cmsa7o0wg00029xkg2eyhdsc8','{\"month\": \"2026-08\"}','2026-08-01 10:10:55.751'),('cmsa7oa3s00059xkgdp1pts5i','cmsa522ew00069xg0uaut96rp','EXPORT','MONTHLY_REPORT','2026-08','{\"format\": \"csv\", \"rowCount\": 4}','2026-08-01 10:11:07.433'),('cmsa7ouxc00069xkgnituua77','cmsa522ew00069xg0uaut96rp','EXPORT','MONTHLY_REPORT','2026-08','{\"format\": \"csv\", \"rowCount\": 4}','2026-08-01 10:11:34.417'),('cmsa7ouxk00079xkg9btr3gz3','cmsa522ew00069xg0uaut96rp','LOCK','ATTENDANCE_PERIOD','cmsa7o0wg00029xkg2eyhdsc8','{\"month\": \"2026-08\"}','2026-08-01 10:11:34.424'),('cmsa7ov4j00089xkgvg2r2dz4','cmsa522ew00069xg0uaut96rp','UNLOCK','ATTENDANCE_PERIOD','cmsa7o0wg00029xkg2eyhdsc8','{\"month\": \"2026-08\"}','2026-08-01 10:11:34.675'),('cmsa7ux01000b9xkghk6kt5qw','cmsa6cvhl00019x4cs159f0y9','CREATE','LEAVE_REQUEST','cmsa7uwzz000a9xkgao91hzzc','{\"endAt\": \"2026-08-27T16:00:00.000Z\", \"startAt\": \"2026-08-26T16:00:00.000Z\", \"leaveType\": \"??\"}','2026-08-01 10:16:17.041'),('cmsa7ux09000c9xkgc9oc40z2','cmsa522ew00069xg0uaut96rp','LOCK','ATTENDANCE_PERIOD','cmsa7o0wg00029xkg2eyhdsc8','{\"month\": \"2026-08\"}','2026-08-01 10:16:17.049'),('cmsa7ux0t000d9xkgu5977726','cmsa522ew00069xg0uaut96rp','UNLOCK','ATTENDANCE_PERIOD','cmsa7o0wg00029xkg2eyhdsc8','{\"month\": \"2026-08\"}','2026-08-01 10:16:17.069'),('cmsa7ux1b000i9xkgr70qa0yt','cmsa522ew00069xg0uaut96rp','APPROVE','LEAVE_REQUEST','cmsa7uwzz000a9xkgao91hzzc','{\"comment\": \"?????\", \"decision\": \"APPROVED\", \"requestType\": \"LEAVE\"}','2026-08-01 10:16:17.088'),('cmsa80bu1000p9xkgetcr958r','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bsv000m9xkgy9rt0ud9','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.545'),('cmsa80buv000w9xkg60su9iv2','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80btm000o9xkg5q89d42g','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.575'),('cmsa80bv200119xkga4sy6k2s','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bu4000r9xkgkccouau1','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.582'),('cmsa80bv8001k9xkghz4xb7wl','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bum000t9xkgb35j6m4x','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.589'),('cmsa80bv9001n9xkg4tfoh0ti','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80buo000v9xkgwh1t2y82','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.590'),('cmsa80bvd00209xkgr2pabe3z','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80buw000y9xkgvs4dv2s5','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.593'),('cmsa80bvm00299xkg8mwdjtjn','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv000109xkgizn0c1ec','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.602'),('cmsa80bvs002i9xkg34kusq7g','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv200139xkgeq0qnexv','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.608'),('cmsa80bvt002j9xkgwj53y6vn','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv300159xkgmesuc05j','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.609'),('cmsa80bvu002m9xkga74slog9','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv300179xkg9jcounch','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.610'),('cmsa80bvv002w9xkgd34pyxbk','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv6001b9xkg6ocsl7a7','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.612'),('cmsa80bvw00309xkg1ely1yth','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv600199xkg30bfwsst','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.612'),('cmsa80bvx00379xkgyhw28h8t','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv7001g9xkgyklksj21','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.613'),('cmsa80bvy003g9xkg6pxzy5ox','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv7001d9xkgtxy028aa','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.612'),('cmsa80bvy003h9xkgoxup5nmc','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv8001j9xkg021zms22','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.615'),('cmsa80bvz003i9xkge4fx750s','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv7001h9xkguv5ydkds','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.614'),('cmsa80bvz003k9xkgxeb1z6ft','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv9001m9xkgqhjy02z2','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.616'),('cmsa80bw1003w9xkgowqldskj','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bv9001p9xkgn1ovq70m','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.617'),('cmsa80bw100419xkg8mf7hfyt','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bva001r9xkg1wyed9qi','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.618'),('cmsa80bw200469xkggcqjzf7u','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvb001t9xkgfuqbgbwo','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.619'),('cmsa80bw300499xkgcdxdh92f','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvc001v9xkgxof94ag3','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.619'),('cmsa80bw3004c9xkg6jz5d7d6','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvd001z9xkgrt94lu1l','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.620'),('cmsa80bw5004l9xkgrnfd5d7l','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvc001x9xkg62fi9jb3','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.619'),('cmsa80bw700569xkgudsirxjm','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvk00229xkg1jkct9zr','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.623'),('cmsa80bw800599xkgrec2ad3q','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvl00249xkgylfag34k','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.624'),('cmsa80bw9005i9xkg0spw2lj7','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvm00269xkg4i2z6uh6','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.625'),('cmsa80bw9005n9xkgsmgq7llk','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvm00289xkgr48r614g','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.626'),('cmsa80bwa005q9xkgyq6ixrob','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvm002b9xkge2aagqoy','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.626'),('cmsa80bwe006h9xkgg39t1qos','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvr002f9xkgfe81fska','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.630'),('cmsa80bwe006i9xkgeea6vphe','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvo002d9xkgd5jhfyrz','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.628'),('cmsa80bwe006l9xkgqcai94og','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvs002h9xkgyntym3b5','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.631'),('cmsa80bwf006y9xkg91undj7c','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvt002l9xkg1obio689','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.632'),('cmsa80bwg00719xkg4p9mn6g5','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvv002o9xkgawe5sv2i','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.632'),('cmsa80bwg00729xkgh37omifk','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvv002q9xkgaqgylg7g','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.632'),('cmsa80bwg00739xkgx2k45q1u','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvv002u9xkg9gz3dxvi','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.633'),('cmsa80bwg00749xkgn8n5mty8','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvw00349xkgmbdhbdow','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.633'),('cmsa80bwg00759xkgb4t2m1y5','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvw00329xkg0mcxcgjv','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.633'),('cmsa80bwh00769xkgkyacd47j','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvv002s9xkg81nshsvr','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.633'),('cmsa80bwh00779xkg9cwskn37','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvw002z9xkgz867xcrg','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.634'),('cmsa80bwh00789xkgmez5jbmb','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvv002x9xkgczgk3eex','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.634'),('cmsa80bwh00799xkgom0sjf4f','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvw00369xkg8lwna8vm','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.634'),('cmsa80bwi007a9xkghw754ixd','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvy00399xkgygv1b0lr','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.635'),('cmsa80bwj007b9xkgui4ubhs1','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw0003p9xkgan47qace','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.635'),('cmsa80bwj007c9xkg3ixwzmwn','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw1003y9xkghuhqcoiv','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.636'),('cmsa80bwj007d9xkgog00jrsh','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw100409xkg22hu8pzy','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.636'),('cmsa80bwk007e9xkg8tuuak0t','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvy003d9xkgends9hbf','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.635'),('cmsa80bwk007f9xkg85smocuk','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw200459xkg1pfd0di1','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.637'),('cmsa80bwk007g9xkgmzm77cpt','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw0003r9xkgx18p929a','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.635'),('cmsa80bwl007h9xkgn65xosez','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw100439xkgueowo041','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.637'),('cmsa80bwl007i9xkgynp2y7tz','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw200489xkgw5dbut1d','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.637'),('cmsa80bwl007j9xkgo5h3q148','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw3004b9xkgfnnietdf','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.637'),('cmsa80bwl007k9xkgh3sytwyy','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw4004e9xkgm0m2j9qo','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.637'),('cmsa80bwl007l9xkgl7rxhjed','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw5004i9xkgvxvml662','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.637'),('cmsa80bwl007m9xkgia7fbdtj','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw5004n9xkg0n1w0u5t','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.638'),('cmsa80bwl007n9xkg274y2nmw','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw5004g9xkg0w0ajilr','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.638'),('cmsa80bwm007o9xkg65henwfj','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw6004z9xkgsg5t07n1','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.638'),('cmsa80bwm007p9xkgedea1ipx','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw6004y9xkgki00z4yq','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.638'),('cmsa80bwm007q9xkg7eudkqwz','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw5004t9xkg3hts0944','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.638'),('cmsa80bwm007r9xkg5ez4j1gz','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw6004w9xkg79oyz0ws','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.639'),('cmsa80bwn007s9xkgvkvlevou','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw600559xkgi4n1eq0i','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.639'),('cmsa80bwn007t9xkgb9gk710m','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw5004r9xkg7ibgyvkw','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.638'),('cmsa80bwo007u9xkg0pp89mpx','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw600539xkg1eng8v6u','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.639'),('cmsa80bwo007v9xkgl23008cl','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw700589xkgod1j9sge','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.639'),('cmsa80bwo007w9xkg7a1dabnj','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw8005b9xkg9xdfwna8','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.639'),('cmsa80bwp007x9xkguyb3ts4m','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw9005p9xkgobc1wpzu','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.640'),('cmsa80bwp007y9xkgwe9eptg9','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwa005u9xkg9jx2erei','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.640'),('cmsa80bwp007z9xkgxrjur4rq','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwa005s9xkg7bnqvtns','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.640'),('cmsa80bwp00809xkgdfteat2l','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwb00609xkgqpgo0rid','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.641'),('cmsa80bwp00819xkgmr71pv98','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwb005y9xkgwff4h4qd','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.641'),('cmsa80bwp00829xkgxxuivnoq','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwb00629xkgnsobpl97','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.641'),('cmsa80bwp00839xkgf3rojc91','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwb005w9xkgqbejt00d','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.641'),('cmsa80bwp00849xkg1qcpvt76','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwc00649xkgijcagraz','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.641'),('cmsa80bwp00859xkgat9g8ucg','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwc00689xkgscmh5gmo','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.642'),('cmsa80bwq00869xkgx7rknktz','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwc00669xkgoxff1gmf','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.642'),('cmsa80bwr00879xkgwlhranx4','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwc006a9xkg3uo2ms2i','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.642'),('cmsa80bws00889xkgkh5h6sph','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwd006g9xkgb3c9w3iy','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.643'),('cmsa80bws00899xkgk347e5dm','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwd006e9xkgfkhnbdnf','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.643'),('cmsa80bws008a9xkgz67a43je','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwd006c9xkg5ji2gwyy','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.643'),('cmsa80bws008b9xkg3ezr5amd','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwe006n9xkgcxsx039a','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.644'),('cmsa80bwt008c9xkgutq8dllv','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwf006p9xkgqmy8j56e','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.644'),('cmsa80bwt008d9xkge1onp9ay','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwf006t9xkg0bn85tck','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.644'),('cmsa80bwt008e9xkgctgijlhz','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwf00709xkgz7fiovxj','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.645'),('cmsa80bxj008f9xkgp8j8vbkt','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw600519xkg5r2p6w8e','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.672'),('cmsa80bxk008g9xkgroko6ewg','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw0003v9xkgdxur488n','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.672'),('cmsa80bxk008h9xkgf1mq7iem','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwf006r9xkg0qg8qx22','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.672'),('cmsa80bxk008i9xkgklq6r16k','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwf006w9xkg0gmtwmqk','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.673'),('cmsa80bxl008j9xkg9puc4cf4','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw9005h9xkgx0cwj3df','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.673'),('cmsa80bxl008k9xkgkehq8r0f','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwe006k9xkgpyyb6cuj','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.673'),('cmsa80bxl008l9xkgg4nictu7','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw0003t9xkgf30plcnl','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.674'),('cmsa80bxl008m9xkgfof8r4nz','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw9005k9xkgyk5ko4gw','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.674'),('cmsa80bxl008n9xkg7ow5dol6','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw5004k9xkg0xt5nedl','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.674'),('cmsa80bxl008o9xkg97xxrbdv','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw9005m9xkgr17eoei1','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.674'),('cmsa80bxm008p9xkgk9r5ly53','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvz003l9xkg1nzwlgsi','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.674'),('cmsa80bxm008q9xkgufczcabh','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw5004p9xkgpf2fn9yi','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.674'),('cmsa80bxm008r9xkglhguvdqr','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw8005e9xkg3m1lwcd7','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.674'),('cmsa80bxm008s9xkglkz23zlp','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvy003f9xkgaqn73bgz','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.674'),('cmsa80bxm008t9xkg87njw1nm','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bwf006x9xkgooy8untf','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.674'),('cmsa80bxm008u9xkgst2gvpt9','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvz003n9xkgqf718rcu','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.674'),('cmsa80bxm008v9xkgolqgm27m','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bw8005f9xkgmg2hrgh5','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.675'),('cmsa80bxo008y9xkgdaju0h89','cmsa80bhq000k9xkg38yxal8q','PUNCH','PUNCH_RECORD','cmsa80bvy003b9xkgihgrtqrp','{\"source\": \"P6-LOAD\", \"dateKey\": \"2026-08-01\", \"punchType\": \"CHECK_IN\"}','2026-08-01 10:20:29.676');
/*!40000 ALTER TABLE `auditlog` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `correctionrequest`
--

DROP TABLE IF EXISTS `correctionrequest`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `correctionrequest` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `attendanceDate` date NOT NULL,
  `requestedInAt` datetime(3) DEFAULT NULL,
  `requestedOutAt` datetime(3) DEFAULT NULL,
  `reason` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('PENDING','APPROVED','REJECTED','WITHDRAWN') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `withdrawnAt` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `CorrectionRequest_userId_attendanceDate_idx` (`userId`,`attendanceDate`),
  KEY `CorrectionRequest_status_createdAt_idx` (`status`,`createdAt`),
  CONSTRAINT `CorrectionRequest_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `correctionrequest`
--

LOCK TABLES `correctionrequest` WRITE;
/*!40000 ALTER TABLE `correctionrequest` DISABLE KEYS */;
INSERT INTO `correctionrequest` VALUES ('cmsa6cvrh000b9x4cssdr7wld','cmsa6cvhl00019x4cs159f0y9','2026-08-13','2026-08-13 09:12:00.000','2026-08-13 09:16:00.000','??4????','APPROVED','2026-08-01 09:34:16.014','2026-08-01 09:34:16.022',NULL);
/*!40000 ALTER TABLE `correctionrequest` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `department`
--

DROP TABLE IF EXISTS `department`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `department` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `parentId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Department_code_key` (`code`),
  KEY `Department_parentId_idx` (`parentId`),
  CONSTRAINT `Department_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `department` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `department`
--

LOCK TABLES `department` WRITE;
/*!40000 ALTER TABLE `department` DISABLE KEYS */;
INSERT INTO `department` VALUES ('cmsa5227900009xg0jxtaoeg2','系统管理组','SYS',NULL,'2026-08-01 08:57:51.525','2026-08-01 09:32:33.442'),('cmsa523mi00009x1sm8glabyy','???','CHINESE',NULL,'2026-08-01 08:57:53.370','2026-08-01 08:57:53.370');
/*!40000 ALTER TABLE `department` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `holiday`
--

DROP TABLE IF EXISTS `holiday`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `holiday` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `holidayDate` date NOT NULL,
  `isWorkingDay` tinyint(1) NOT NULL DEFAULT '0',
  `note` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Holiday_holidayDate_key` (`holidayDate`),
  KEY `Holiday_holidayDate_isWorkingDay_idx` (`holidayDate`,`isWorkingDay`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `holiday`
--

LOCK TABLES `holiday` WRITE;
/*!40000 ALTER TABLE `holiday` DISABLE KEYS */;
/*!40000 ALTER TABLE `holiday` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leaverequest`
--

DROP TABLE IF EXISTS `leaverequest`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leaverequest` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `leaveType` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `startAt` datetime(3) NOT NULL,
  `endAt` datetime(3) NOT NULL,
  `reason` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('PENDING','APPROVED','REJECTED','WITHDRAWN') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `withdrawnAt` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `LeaveRequest_userId_startAt_endAt_idx` (`userId`,`startAt`,`endAt`),
  KEY `LeaveRequest_status_createdAt_idx` (`status`,`createdAt`),
  CONSTRAINT `LeaveRequest_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leaverequest`
--

LOCK TABLES `leaverequest` WRITE;
/*!40000 ALTER TABLE `leaverequest` DISABLE KEYS */;
INSERT INTO `leaverequest` VALUES ('cmsa6cvpo00039x4cbkqnt2il','cmsa6cvhl00019x4cs159f0y9','??','2026-08-09 16:00:00.000','2026-08-11 16:00:00.000','??4????','APPROVED','2026-08-01 09:34:15.948','2026-08-01 09:34:15.972',NULL),('cmsa73h9p00019xfocgkf1p6c','cmsa6cvhl00019x4cs159f0y9','??','2026-08-19 16:00:00.000','2026-08-20 16:00:00.000','??????','REJECTED','2026-08-01 09:54:56.942','2026-08-01 09:54:56.952',NULL),('cmsa7uwzz000a9xkgao91hzzc','cmsa6cvhl00019x4cs159f0y9','??','2026-08-26 16:00:00.000','2026-08-27 16:00:00.000','??????','APPROVED','2026-08-01 10:16:17.039','2026-08-01 10:16:17.075',NULL);
/*!40000 ALTER TABLE `leaverequest` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `punchrecord`
--

DROP TABLE IF EXISTS `punchrecord`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `punchrecord` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `punchType` enum('CHECK_IN','CHECK_OUT') COLLATE utf8mb4_unicode_ci NOT NULL,
  `punchedAt` datetime(3) NOT NULL,
  `source` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `requestId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `PunchRecord_requestId_key` (`requestId`),
  KEY `PunchRecord_userId_punchedAt_idx` (`userId`,`punchedAt`),
  KEY `PunchRecord_punchedAt_punchType_idx` (`punchedAt`,`punchType`),
  CONSTRAINT `PunchRecord_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `punchrecord`
--

LOCK TABLES `punchrecord` WRITE;
/*!40000 ALTER TABLE `punchrecord` DISABLE KEYS */;
INSERT INTO `punchrecord` VALUES ('cmsa5if3q00029xk8j24e75j0','cmsa523t500029x1s0nho6rkn','CHECK_IN','2026-08-01 09:10:34.739','H5',NULL,NULL,'f7baf993-d367-4112-8db7-f05dc487ffb4','2026-08-01 09:10:34.743'),('cmsa5if4e00089xk8cnv532yk','cmsa523t500029x1s0nho6rkn','CHECK_OUT','2026-08-01 09:10:34.763','H5',NULL,NULL,'1281f0dd-ef17-45ea-9496-089cb31112b5','2026-08-01 09:10:34.766'),('cmsa5m3zc00049x0c3zdovs3q','cmsa5m3s300029x0chst6fpcm','CHECK_IN','2026-08-01 09:13:26.944','H5',NULL,NULL,'ffa87a2e-029b-4d28-92e3-01df16989e1c','2026-08-01 09:13:26.952'),('cmsa5m3zq00089x0c7b4z8jri','cmsa5m3s300029x0chst6fpcm','CHECK_OUT','2026-08-01 09:13:26.963','H5',NULL,NULL,'53f380ef-0a00-4494-a6ba-a880ddcb9998','2026-08-01 09:13:26.967'),('cmsa80bsv000m9xkgy9rt0ud9','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.462','P6-LOAD',NULL,NULL,'p6-load-0-0d40780f-b04b-4585-bf03-6ae3e7aa72e6','2026-08-01 10:20:29.503'),('cmsa80btm000o9xkg5q89d42g','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.465','P6-LOAD',NULL,NULL,'p6-load-1-41b782b1-aab8-4d91-939f-67e549af1c3e','2026-08-01 10:20:29.530'),('cmsa80bu4000r9xkgkccouau1','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.466','P6-LOAD',NULL,NULL,'p6-load-2-8288b109-ecce-4762-9e54-4130edd3d59d','2026-08-01 10:20:29.548'),('cmsa80bum000t9xkgb35j6m4x','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.468','P6-LOAD',NULL,NULL,'p6-load-4-ae7fedfd-45d6-4cbb-8a66-de218fd5d826','2026-08-01 10:20:29.566'),('cmsa80buo000v9xkgwh1t2y82','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.469','P6-LOAD',NULL,NULL,'p6-load-5-216abf05-9a71-4c09-8458-5a40b9a7b3ae','2026-08-01 10:20:29.568'),('cmsa80buw000y9xkgvs4dv2s5','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.471','P6-LOAD',NULL,NULL,'p6-load-3-9e60ea29-553f-484e-91db-64d9542bb325','2026-08-01 10:20:29.576'),('cmsa80bv000109xkgizn0c1ec','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.474','P6-LOAD',NULL,NULL,'p6-load-7-1be07440-32ac-4434-abd7-198c7423f18e','2026-08-01 10:20:29.580'),('cmsa80bv200139xkgeq0qnexv','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.476','P6-LOAD',NULL,NULL,'p6-load-6-d1c4df9d-f583-4a22-9809-9493488e9eb7','2026-08-01 10:20:29.583'),('cmsa80bv300159xkgmesuc05j','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.477','P6-LOAD',NULL,NULL,'p6-load-9-9d7fdc27-eeb8-44e4-8c9f-be3c6ad4bf49','2026-08-01 10:20:29.583'),('cmsa80bv300179xkg9jcounch','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.477','P6-LOAD',NULL,NULL,'p6-load-10-9b6190af-f518-45dc-af63-aba44b76d30e','2026-08-01 10:20:29.584'),('cmsa80bv600199xkg30bfwsst','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.479','P6-LOAD',NULL,NULL,'p6-load-11-9e8309f2-d829-4185-9bbe-9248bc111a23','2026-08-01 10:20:29.586'),('cmsa80bv6001b9xkg6ocsl7a7','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.480','P6-LOAD',NULL,NULL,'p6-load-12-d29ecc17-25a1-4caa-a9c9-08c0a9e17066','2026-08-01 10:20:29.587'),('cmsa80bv7001d9xkgtxy028aa','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.481','P6-LOAD',NULL,NULL,'p6-load-8-603c112b-5b56-4f22-8648-b277c26a3fc7','2026-08-01 10:20:29.587'),('cmsa80bv7001g9xkgyklksj21','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.483','P6-LOAD',NULL,NULL,'p6-load-13-55108385-a8aa-4375-af29-47204166ab81','2026-08-01 10:20:29.588'),('cmsa80bv7001h9xkguv5ydkds','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.485','P6-LOAD',NULL,NULL,'p6-load-14-fc1b56a6-2edf-47cf-a7ff-d2316f59afa5','2026-08-01 10:20:29.588'),('cmsa80bv8001j9xkg021zms22','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.488','P6-LOAD',NULL,NULL,'p6-load-15-7f51e3e1-c469-4488-bf9b-503b8fcaf6fd','2026-08-01 10:20:29.588'),('cmsa80bv9001m9xkgqhjy02z2','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.489','P6-LOAD',NULL,NULL,'p6-load-16-a9086c97-30bc-40ff-900f-9cef7711b8af','2026-08-01 10:20:29.589'),('cmsa80bv9001p9xkgn1ovq70m','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.490','P6-LOAD',NULL,NULL,'p6-load-17-ebba79fa-88c1-4003-9103-1fc7070f18a7','2026-08-01 10:20:29.590'),('cmsa80bva001r9xkg1wyed9qi','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.492','P6-LOAD',NULL,NULL,'p6-load-18-2382b4e5-ef5a-4bf0-87f3-9f4cc5890f03','2026-08-01 10:20:29.591'),('cmsa80bvb001t9xkgfuqbgbwo','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.493','P6-LOAD',NULL,NULL,'p6-load-19-aea0af5c-75e7-4e6e-bffc-eb567a99ee8e','2026-08-01 10:20:29.591'),('cmsa80bvc001v9xkgxof94ag3','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.494','P6-LOAD',NULL,NULL,'p6-load-20-f9549484-34fa-42de-a9c6-859f36d4a6f8','2026-08-01 10:20:29.592'),('cmsa80bvc001x9xkg62fi9jb3','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.497','P6-LOAD',NULL,NULL,'p6-load-21-c0b2008b-371c-4d35-ba2f-07cbeface175','2026-08-01 10:20:29.593'),('cmsa80bvd001z9xkgrt94lu1l','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.500','P6-LOAD',NULL,NULL,'p6-load-22-428acdb2-7059-4157-b727-8b469132bba7','2026-08-01 10:20:29.593'),('cmsa80bvk00229xkg1jkct9zr','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.502','P6-LOAD',NULL,NULL,'p6-load-23-a63ffe26-96a9-4495-85e9-8a68e100d035','2026-08-01 10:20:29.601'),('cmsa80bvl00249xkgylfag34k','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.505','P6-LOAD',NULL,NULL,'p6-load-24-eef6e78d-76d9-4217-b8df-d4f6775df1fe','2026-08-01 10:20:29.602'),('cmsa80bvm00269xkg4i2z6uh6','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.506','P6-LOAD',NULL,NULL,'p6-load-25-1b270d23-5302-47fa-bc31-3f2b75045c6e','2026-08-01 10:20:29.602'),('cmsa80bvm00289xkgr48r614g','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.507','P6-LOAD',NULL,NULL,'p6-load-26-07068319-246e-422c-a369-0e3ed0853380','2026-08-01 10:20:29.602'),('cmsa80bvm002b9xkge2aagqoy','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.506','P6-LOAD',NULL,NULL,'p6-load-27-193a1de4-9a8f-42fc-8a56-4f699b071ce1','2026-08-01 10:20:29.602'),('cmsa80bvo002d9xkgd5jhfyrz','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.510','P6-LOAD',NULL,NULL,'p6-load-28-31ab0f68-6073-4f72-b947-54bf177cb377','2026-08-01 10:20:29.605'),('cmsa80bvr002f9xkgfe81fska','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.514','P6-LOAD',NULL,NULL,'p6-load-29-7c3a0e84-6bc0-43d8-93b7-a1c021bb622d','2026-08-01 10:20:29.607'),('cmsa80bvs002h9xkgyntym3b5','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.516','P6-LOAD',NULL,NULL,'p6-load-30-dccc7bcc-6cea-485e-957c-e1c25b9e95bd','2026-08-01 10:20:29.608'),('cmsa80bvt002l9xkg1obio689','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.518','P6-LOAD',NULL,NULL,'p6-load-31-94040d9e-6b75-4085-bfac-6a387ce52c2b','2026-08-01 10:20:29.609'),('cmsa80bvv002o9xkgawe5sv2i','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.519','P6-LOAD',NULL,NULL,'p6-load-32-a9b327d7-33d6-43c7-9d23-0ee4e050e28c','2026-08-01 10:20:29.611'),('cmsa80bvv002q9xkgaqgylg7g','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.520','P6-LOAD',NULL,NULL,'p6-load-33-00c2b441-3475-4007-8c90-b96547ce2ea6','2026-08-01 10:20:29.611'),('cmsa80bvv002s9xkg81nshsvr','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.521','P6-LOAD',NULL,NULL,'p6-load-34-da61c2a8-cf65-40b1-be4e-a3b8c755b485','2026-08-01 10:20:29.612'),('cmsa80bvv002u9xkg9gz3dxvi','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.522','P6-LOAD',NULL,NULL,'p6-load-35-01235b9a-60a6-469f-9bbc-075ab2958cff','2026-08-01 10:20:29.612'),('cmsa80bvv002x9xkgczgk3eex','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.522','P6-LOAD',NULL,NULL,'p6-load-36-26b240e0-f386-41cb-8dbb-6d9e0fea48ea','2026-08-01 10:20:29.612'),('cmsa80bvw002z9xkgz867xcrg','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.524','P6-LOAD',NULL,NULL,'p6-load-37-40de17fd-0370-4501-865f-b2c720382bf3','2026-08-01 10:20:29.612'),('cmsa80bvw00329xkg0mcxcgjv','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.524','P6-LOAD',NULL,NULL,'p6-load-38-35fed3c6-bcc9-467f-a208-ff02944a1a7d','2026-08-01 10:20:29.612'),('cmsa80bvw00349xkgmbdhbdow','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.525','P6-LOAD',NULL,NULL,'p6-load-39-e949b1b0-b995-4699-8ef4-b6ccd0ba8860','2026-08-01 10:20:29.612'),('cmsa80bvw00369xkg8lwna8vm','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.526','P6-LOAD',NULL,NULL,'p6-load-41-e626d766-e10a-4d73-a731-cc6e79c0823c','2026-08-01 10:20:29.613'),('cmsa80bvy00399xkgygv1b0lr','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.526','P6-LOAD',NULL,NULL,'p6-load-40-f8862ef2-ec2b-4154-8d47-5aac72169c50','2026-08-01 10:20:29.612'),('cmsa80bvy003b9xkgihgrtqrp','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.527','P6-LOAD',NULL,NULL,'p6-load-42-e81537b3-e208-47b4-85b1-12a6ce206c13','2026-08-01 10:20:29.613'),('cmsa80bvy003d9xkgends9hbf','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.529','P6-LOAD',NULL,NULL,'p6-load-46-8be40c2d-d488-4e8d-ac31-7f62e13adea1','2026-08-01 10:20:29.614'),('cmsa80bvy003f9xkgaqn73bgz','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.527','P6-LOAD',NULL,NULL,'p6-load-43-26f10e50-acd6-49cc-925e-615df090626a','2026-08-01 10:20:29.613'),('cmsa80bvz003l9xkg1nzwlgsi','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.529','P6-LOAD',NULL,NULL,'p6-load-45-c4ca63f9-0d7a-44ad-ab47-980f34ae7661','2026-08-01 10:20:29.614'),('cmsa80bvz003n9xkgqf718rcu','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.528','P6-LOAD',NULL,NULL,'p6-load-44-e5fe7fb0-fc3d-41bc-ab45-9f20655f438e','2026-08-01 10:20:29.614'),('cmsa80bw0003p9xkgan47qace','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.531','P6-LOAD',NULL,NULL,'p6-load-49-d1c691bd-db27-4ec9-9499-2cb6cef20a67','2026-08-01 10:20:29.616'),('cmsa80bw0003r9xkgx18p929a','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.532','P6-LOAD',NULL,NULL,'p6-load-50-6d7cce82-3511-4dc1-82e7-831d3565e3e0','2026-08-01 10:20:29.617'),('cmsa80bw0003t9xkgf30plcnl','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.531','P6-LOAD',NULL,NULL,'p6-load-48-84e98369-be2e-41e4-a09a-07fdc5e90b48','2026-08-01 10:20:29.615'),('cmsa80bw0003v9xkgdxur488n','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.530','P6-LOAD',NULL,NULL,'p6-load-47-1dd5eacd-363d-4ff3-ad78-4241ce85ed2d','2026-08-01 10:20:29.615'),('cmsa80bw1003y9xkghuhqcoiv','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.533','P6-LOAD',NULL,NULL,'p6-load-51-8dde8315-3e90-41e9-a0fe-eed5aa8dc36b','2026-08-01 10:20:29.617'),('cmsa80bw100409xkg22hu8pzy','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.534','P6-LOAD',NULL,NULL,'p6-load-53-ac81fa9a-e1dd-4bbe-a56f-0d5de7667173','2026-08-01 10:20:29.618'),('cmsa80bw100439xkgueowo041','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.534','P6-LOAD',NULL,NULL,'p6-load-52-560f1d8e-4391-4c35-817b-191e03ff6500','2026-08-01 10:20:29.618'),('cmsa80bw200459xkg1pfd0di1','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.535','P6-LOAD',NULL,NULL,'p6-load-56-d34a5ba2-a62a-42cc-aced-ddfdc1c088e6','2026-08-01 10:20:29.618'),('cmsa80bw200489xkgw5dbut1d','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.536','P6-LOAD',NULL,NULL,'p6-load-57-89d61727-47a7-42bd-8c06-053897a69ba1','2026-08-01 10:20:29.619'),('cmsa80bw3004b9xkgfnnietdf','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.539','P6-LOAD',NULL,NULL,'p6-load-62-8df9be05-fde8-412f-8e8b-d09b32ad629e','2026-08-01 10:20:29.619'),('cmsa80bw4004e9xkgm0m2j9qo','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.535','P6-LOAD',NULL,NULL,'p6-load-54-1bfeb4e4-fe9b-4eb8-992e-33e514974324','2026-08-01 10:20:29.621'),('cmsa80bw5004g9xkg0w0ajilr','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.542','P6-LOAD',NULL,NULL,'p6-load-66-f0e60ad4-9e7f-4cc1-94f2-e417aca2f11d','2026-08-01 10:20:29.621'),('cmsa80bw5004i9xkgvxvml662','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.535','P6-LOAD',NULL,NULL,'p6-load-55-84b5d244-e397-4d2c-b0ae-126d52ea2d7d','2026-08-01 10:20:29.621'),('cmsa80bw5004k9xkg0xt5nedl','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.540','P6-LOAD',NULL,NULL,'p6-load-63-bc2ef64a-465f-46ba-a9ba-276502c8e672','2026-08-01 10:20:29.619'),('cmsa80bw5004n9xkg0n1w0u5t','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.536','P6-LOAD',NULL,NULL,'p6-load-58-3b719fea-7c62-40ed-afd5-3a2e4a437c5d','2026-08-01 10:20:29.621'),('cmsa80bw5004p9xkgpf2fn9yi','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.540','P6-LOAD',NULL,NULL,'p6-load-64-ea804e77-687c-4242-bdac-1a3ae2693e33','2026-08-01 10:20:29.620'),('cmsa80bw5004r9xkg7ibgyvkw','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.542','P6-LOAD',NULL,NULL,'p6-load-67-a945bb37-d0df-419a-ae68-e99e79eadd86','2026-08-01 10:20:29.622'),('cmsa80bw5004t9xkg3hts0944','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.538','P6-LOAD',NULL,NULL,'p6-load-60-92d082b6-c070-4ee8-ac8f-1f7299d73da7','2026-08-01 10:20:29.622'),('cmsa80bw6004w9xkg79oyz0ws','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.537','P6-LOAD',NULL,NULL,'p6-load-59-1a66e9fc-78cd-43f9-a6b2-82ceb00eee06','2026-08-01 10:20:29.622'),('cmsa80bw6004y9xkgki00z4yq','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.538','P6-LOAD',NULL,NULL,'p6-load-61-3728964c-c9bf-434b-a694-f3d8fa3ca9a8','2026-08-01 10:20:29.622'),('cmsa80bw6004z9xkgsg5t07n1','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.543','P6-LOAD',NULL,NULL,'p6-load-68-63eff314-07c4-4bf2-8ebf-a00b85ccacb3','2026-08-01 10:20:29.622'),('cmsa80bw600519xkg5r2p6w8e','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.541','P6-LOAD',NULL,NULL,'p6-load-65-f9e5f117-5a44-44af-9198-a996fb3d24bc','2026-08-01 10:20:29.620'),('cmsa80bw600539xkg1eng8v6u','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.544','P6-LOAD',NULL,NULL,'p6-load-69-8e4cbaf0-1559-4342-acad-5a6a0166b0c8','2026-08-01 10:20:29.622'),('cmsa80bw600559xkgi4n1eq0i','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.544','P6-LOAD',NULL,NULL,'p6-load-70-33b2a6c1-ef33-4f5e-a6db-b58327d3bd44','2026-08-01 10:20:29.623'),('cmsa80bw700589xkgod1j9sge','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.548','P6-LOAD',NULL,NULL,'p6-load-75-0e7f0f6b-2ca6-4485-a8cc-2509a9d20560','2026-08-01 10:20:29.624'),('cmsa80bw8005b9xkg9xdfwna8','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.549','P6-LOAD',NULL,NULL,'p6-load-77-29cd6c44-1721-4268-965c-ff02f1c79954','2026-08-01 10:20:29.625'),('cmsa80bw8005e9xkg3m1lwcd7','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.545','P6-LOAD',NULL,NULL,'p6-load-72-0fae5cff-529e-48f5-bc37-8c53684fd562','2026-08-01 10:20:29.623'),('cmsa80bw8005f9xkgmg2hrgh5','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.546','P6-LOAD',NULL,NULL,'p6-load-73-785c7c16-e691-4865-a97d-bcddf25b844c','2026-08-01 10:20:29.623'),('cmsa80bw9005h9xkgx0cwj3df','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.545','P6-LOAD',NULL,NULL,'p6-load-71-fd9bacc0-edec-4977-8e4f-ed853436e033','2026-08-01 10:20:29.623'),('cmsa80bw9005k9xkgyk5ko4gw','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.548','P6-LOAD',NULL,NULL,'p6-load-74-ad4c405e-7480-447a-9f97-dbfeb6952c84','2026-08-01 10:20:29.624'),('cmsa80bw9005m9xkgr17eoei1','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.549','P6-LOAD',NULL,NULL,'p6-load-76-894858b4-dd85-41d1-a52a-4abf823e8dd5','2026-08-01 10:20:29.624'),('cmsa80bw9005p9xkgobc1wpzu','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.550','P6-LOAD',NULL,NULL,'p6-load-78-d8f10b6c-64f1-46c0-9d2b-d0c3c1932570','2026-08-01 10:20:29.626'),('cmsa80bwa005s9xkg7bnqvtns','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.550','P6-LOAD',NULL,NULL,'p6-load-79-3d2d5fcb-14b1-4ed0-8a1c-a25c027b1800','2026-08-01 10:20:29.627'),('cmsa80bwa005u9xkg9jx2erei','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.551','P6-LOAD',NULL,NULL,'p6-load-80-6945abd1-48da-4057-afaf-c591143d1c73','2026-08-01 10:20:29.627'),('cmsa80bwb005w9xkgqbejt00d','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.551','P6-LOAD',NULL,NULL,'p6-load-81-4e8e4ef6-f6b4-4e2e-8edb-edb9c54867f5','2026-08-01 10:20:29.627'),('cmsa80bwb005y9xkgwff4h4qd','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.552','P6-LOAD',NULL,NULL,'p6-load-82-4a268748-bf55-496a-b56d-d854437088be','2026-08-01 10:20:29.627'),('cmsa80bwb00609xkgqpgo0rid','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.552','P6-LOAD',NULL,NULL,'p6-load-83-ce372a7d-b02c-40a5-bccb-85543e156fe2','2026-08-01 10:20:29.628'),('cmsa80bwb00629xkgnsobpl97','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.553','P6-LOAD',NULL,NULL,'p6-load-84-759a98b8-649c-4268-b201-80780c1371b4','2026-08-01 10:20:29.628'),('cmsa80bwc00649xkgijcagraz','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.554','P6-LOAD',NULL,NULL,'p6-load-85-c6a65a8c-b624-419a-9f58-457ce567b5c0','2026-08-01 10:20:29.628'),('cmsa80bwc00669xkgoxff1gmf','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.556','P6-LOAD',NULL,NULL,'p6-load-87-e982f48a-6e4c-4f82-8de4-5c8336286e55','2026-08-01 10:20:29.628'),('cmsa80bwc00689xkgscmh5gmo','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.555','P6-LOAD',NULL,NULL,'p6-load-86-dc054c10-03d5-4487-89c4-61f049219656','2026-08-01 10:20:29.628'),('cmsa80bwc006a9xkg3uo2ms2i','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.556','P6-LOAD',NULL,NULL,'p6-load-89-4dfe3331-001e-4e1e-a693-91b1ec33c99f','2026-08-01 10:20:29.629'),('cmsa80bwd006c9xkg5ji2gwyy','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.557','P6-LOAD',NULL,NULL,'p6-load-90-fd32b73b-ac1d-4861-9210-4ad76cf29043','2026-08-01 10:20:29.629'),('cmsa80bwd006e9xkgfkhnbdnf','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.558','P6-LOAD',NULL,NULL,'p6-load-92-98c68e36-37e7-4cee-8abe-c9f2e085e715','2026-08-01 10:20:29.630'),('cmsa80bwd006g9xkgb3c9w3iy','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.559','P6-LOAD',NULL,NULL,'p6-load-94-59c25de7-ad17-4327-bee7-89c6f18ef065','2026-08-01 10:20:29.630'),('cmsa80bwe006k9xkgpyyb6cuj','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.556','P6-LOAD',NULL,NULL,'p6-load-88-1fcf8a22-cf83-4875-b4c9-4552a4f25cf8','2026-08-01 10:20:29.628'),('cmsa80bwe006n9xkgcxsx039a','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.560','P6-LOAD',NULL,NULL,'p6-load-96-84825eaf-9cd4-43cb-a44f-27c7e5c1184e','2026-08-01 10:20:29.631'),('cmsa80bwf006p9xkgqmy8j56e','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.561','P6-LOAD',NULL,NULL,'p6-load-97-0a64d066-3ee3-4a87-a987-35022e1cb3a6','2026-08-01 10:20:29.631'),('cmsa80bwf006r9xkg0qg8qx22','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.558','P6-LOAD',NULL,NULL,'p6-load-91-6431829a-7ae7-4201-86c8-a322d8807078','2026-08-01 10:20:29.630'),('cmsa80bwf006t9xkg0bn85tck','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.561','P6-LOAD',NULL,NULL,'p6-load-98-2bf331d2-396a-4331-aed2-8c041d25cdbc','2026-08-01 10:20:29.632'),('cmsa80bwf006w9xkg0gmtwmqk','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.560','P6-LOAD',NULL,NULL,'p6-load-95-d4941b60-6c88-44cc-a962-a2f1834d416a','2026-08-01 10:20:29.630'),('cmsa80bwf006x9xkgooy8untf','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.559','P6-LOAD',NULL,NULL,'p6-load-93-5674dcfa-4e15-4923-a59c-08d30ddab0df','2026-08-01 10:20:29.630'),('cmsa80bwf00709xkgz7fiovxj','cmsa80bhq000k9xkg38yxal8q','CHECK_IN','2026-08-01 10:20:29.563','P6-LOAD',NULL,NULL,'p6-load-99-8e1127ec-3dad-463d-86a4-604a928a8b06','2026-08-01 10:20:29.632');
/*!40000 ALTER TABLE `punchrecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role`
--

DROP TABLE IF EXISTS `role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `isSystem` tinyint(1) NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Role_code_key` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role`
--

LOCK TABLES `role` WRITE;
/*!40000 ALTER TABLE `role` DISABLE KEYS */;
INSERT INTO `role` VALUES ('cmsa5227g00019xg005z7k9yt','teacher','教师','教师端基础权限',1,'2026-08-01 08:57:51.533','2026-08-01 09:32:33.453'),('cmsa5227i00029xg02dmspk3w','department_leader','部门负责人','查看和审批本部门数据',1,'2026-08-01 08:57:51.533','2026-08-01 09:32:33.453'),('cmsa5227i00039xg0p4stfeb4','system_admin','系统管理员','管理系统账号和权限',1,'2026-08-01 08:57:51.533','2026-08-01 09:32:33.453'),('cmsa5227i00049xg0l9np2umn','attendance_admin','考勤管理员','管理全校考勤业务',1,'2026-08-01 08:57:51.533','2026-08-01 09:32:33.453');
/*!40000 ALTER TABLE `role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `employeeNo` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `passwordHash` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('ACTIVE','INACTIVE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `departmentId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_employeeNo_key` (`employeeNo`),
  UNIQUE KEY `User_phone_key` (`phone`),
  KEY `User_departmentId_status_idx` (`departmentId`,`status`),
  CONSTRAINT `User_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `department` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES ('cmsa522ew00069xg0uaut96rp','admin','系统管理员',NULL,'$2b$12$S69lwZHScVMSLvPisBpaxObXZFWbEz4kkXIkQ4HDoBFYaJVyfthxi','ACTIVE','cmsa5227900009xg0jxtaoeg2','2026-08-01 08:57:51.801','2026-08-01 09:32:33.687'),('cmsa523t500029x1s0nho6rkn','T001','????',NULL,'$2b$12$1tVTTjEX1xuiy8yC.oy/Y.RZEZFVHK10sH0SSQ5.IjudfymTIqdZO','ACTIVE','cmsa523mi00009x1sm8glabyy','2026-08-01 08:57:53.610','2026-08-01 08:57:53.610'),('cmsa5m3s300029x0chst6fpcm','T1785575606','????????',NULL,'$2b$12$TvYjWAq2KI/1EBFMapiQcehJb/06B9JqcSIzdrxeZX6QHLq3KN3ty','ACTIVE','cmsa523mi00009x1sm8glabyy','2026-08-01 09:13:26.691','2026-08-01 09:13:26.691'),('cmsa6cvhl00019x4cs159f0y9','P4TEST001','??4????',NULL,'$2b$12$M4lmrNurrvIJ2rZB9pF.iupexxMXAwXaCi2GhiFChE09egAksWkr.','ACTIVE','cmsa523mi00009x1sm8glabyy','2026-08-01 09:34:15.657','2026-08-01 09:34:15.657'),('cmsa80bhq000k9xkg38yxal8q','P6LOAD001','??6????',NULL,'$2b$12$HzxgAMFbkM3LwWpgUEo4zO2Ju88Dd1WsRKOxqUlJThOW62GizSGO2','ACTIVE','cmsa523mi00009x1sm8glabyy','2026-08-01 10:20:29.102','2026-08-01 10:20:29.102');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `userrole`
--

DROP TABLE IF EXISTS `userrole`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `userrole` (
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `roleId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `assignedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`userId`,`roleId`),
  KEY `UserRole_roleId_idx` (`roleId`),
  CONSTRAINT `UserRole_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `role` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `UserRole_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `userrole`
--

LOCK TABLES `userrole` WRITE;
/*!40000 ALTER TABLE `userrole` DISABLE KEYS */;
INSERT INTO `userrole` VALUES ('cmsa522ew00069xg0uaut96rp','cmsa5227i00039xg0p4stfeb4','2026-08-01 08:57:51.807'),('cmsa523t500029x1s0nho6rkn','cmsa5227g00019xg005z7k9yt','2026-08-01 08:57:53.610'),('cmsa5m3s300029x0chst6fpcm','cmsa5227g00019xg005z7k9yt','2026-08-01 09:13:26.691'),('cmsa6cvhl00019x4cs159f0y9','cmsa5227g00019xg005z7k9yt','2026-08-01 09:34:15.657'),('cmsa80bhq000k9xkg38yxal8q','cmsa5227g00019xg005z7k9yt','2026-08-01 10:20:29.102');
/*!40000 ALTER TABLE `userrole` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-08-14 11:38:57
