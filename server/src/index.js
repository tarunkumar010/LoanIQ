require("dotenv").config();
const express = require("express"), cors = require("cors"), mongoose = require("mongoose");
const app = express();
app.use(cors(), express.json());
app.use("/api", require("./routes"));
mongoose.connect(process.env.MONGO_URI).then(() =>
  app.listen(process.env.PORT, () => console.log("API on :" + process.env.PORT))).catch(e => { console.error(e.message); process.exit(1); });
