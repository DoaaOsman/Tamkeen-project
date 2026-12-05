const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth.middleware");
const { listUsers, setUserStatus, deleteUser } = require("../controllers/admin.controller");
router.use(requireAuth, requireRole("admin"));
router.get("/users", listUsers);
router.patch("/users/:id/status", setUserStatus);
router.delete("/users/:id", deleteUser);
module.exports = router;
