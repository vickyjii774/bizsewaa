// backend/src/routes/officer.routes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const officerController = require("../controllers/officer.controller");

// Protected: Only Officers and Admins can see these internal stats
router.get("/stats", auth, allowRoles("OFFICER", "ADMIN"), officerController.getStats);
router.get("/all", auth, allowRoles("OFFICER", "ADMIN"), officerController.getAllApplications);

module.exports = router;
