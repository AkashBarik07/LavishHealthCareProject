import dotenv from "dotenv";
import connectDB from "./config/mongodb.js";

import { app } from "./app.js";

dotenv.config({
  path: "./.env",
});

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 7002, () => {
      console.log(`server is running at port: ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.log("Mongodb connection failled!!", err.message);
  });

app.get("/", (req, res) => {
  res.send("Welcome to the backend server");
});
