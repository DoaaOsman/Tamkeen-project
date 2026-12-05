const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth.middleware");
const { list, readAll, readOne } = require("../controllers/notification.controller");
router.use(requireAuth);
router.get("/", list);
router.patch("/read-all", readAll);
router.patch("/:id/read", readOne);
module.exports = router;
