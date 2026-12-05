const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth.middleware");
const { listSkills } = require("../controllers/skill.controller");
router.get("/", requireAuth, listSkills);
module.exports = router;
