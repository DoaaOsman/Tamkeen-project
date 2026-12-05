const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth.middleware");
const c = require("../controllers/opportunity.controller");

router.get("/", requireAuth, c.listOpportunities);
router.post("/", requireAuth, requireRole("company"), c.createOpportunity);
router.get("/company/mine", requireAuth, requireRole("company"), c.myOpportunities);
router.patch("/applications/:applicationId", requireAuth, requireRole("company"), c.decideApplication);
router.get("/:id", requireAuth, c.getOpportunity);
router.put("/:id", requireAuth, requireRole("company"), c.updateOpportunity);
router.delete("/:id", requireAuth, requireRole("company"), c.deleteOpportunity);
router.post("/:id/apply", requireAuth, requireRole("student"), c.applyToOpportunity);
router.get("/:id/applicants", requireAuth, requireRole("company"), c.listApplicantsRanked);
module.exports = router;
