const express = require("express");
const authRoutes = require("./auth.routes");
const usersRoutes = require("./users.routes");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    service: "IGM backend API",
    version: "v1",
    status: "ready",
  });
});

router.use("/auth", authRoutes);
router.use("/users", usersRoutes);

module.exports = router;
