function getHealth(req, res) {
  res.json({
    status: "ok",
    service: "igm-backend",
    timestamp: new Date().toISOString(),
  });
}

module.exports = { getHealth };
