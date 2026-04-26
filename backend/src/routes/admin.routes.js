// src/routes/admin.routes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const adminController = require("../controllers/admin.controller");

// Only Admin can see system-wide stats
router.get("/stats", auth, allowRoles("ADMIN"), adminController.getStats);

router.get("/users", auth, allowRoles("ADMIN"), adminController.getAllUsers);
router.post("/users", auth, allowRoles("ADMIN"), adminController.createUser);
router.delete("/users/:id", auth, allowRoles("ADMIN"), adminController.deleteUser);

router.get("/businesses", auth, allowRoles("ADMIN"), adminController.getAllBusinesses);
router.delete("/businesses/:id", auth, allowRoles("ADMIN"), adminController.deleteBusiness);

router.get("/applications", auth, allowRoles("ADMIN"), adminController.getAllApplications);

module.exports = router;
