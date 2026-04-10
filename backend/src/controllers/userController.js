function getMe(req, res) {
  res.json({
    message: "Protected user profile scaffold endpoint",
    auth: req.auth,
  });
}

module.exports = { getMe };
