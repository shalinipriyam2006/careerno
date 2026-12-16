import app from "./backend/app.mjs";
app.listen(
  process.env.PORT || 3030,
  process.env.RENDER ? "0.0.0.0" : "127.0.0.1",
  () => console.log("CareerNova ready"),
);
