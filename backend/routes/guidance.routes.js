const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth.middleware");
const { getLevelSkills, getMyGap, setLevelRequirements, addResource } = require("../controllers/guidance.controller");
router.get("/level-skills", requireAuth, getLevelSkills);
router.get("/my-gap", requireAuth, requireRole("student"), getMyGap);
router.post("/levels", requireAuth, requireRole("admin"), setLevelRequirements);
router.post("/resources", requireAuth, requireRole("admin"), addResource);
module.exports = router;
