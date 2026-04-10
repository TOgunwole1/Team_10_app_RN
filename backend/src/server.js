const env = require("./config/env");
const { app } = require("./app");

app.listen(env.PORT, () => {
  console.log(`IGM backend listening on http://localhost:${env.PORT}`);
  console.log(`Health check: http://localhost:${env.PORT}/health`);
});
