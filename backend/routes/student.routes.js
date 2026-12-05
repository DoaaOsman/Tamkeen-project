const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth.middleware");
const { getProfile, updateProfile, myApplications } = require("../controllers/student.controller");
router.use(requireAuth, requireRole("student"));
router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.get("/applications", myApplications);
module.exports = router;
