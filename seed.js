require("dotenv").config();
const mongoose = require("mongoose");
const Finance = require("./src/models/finance.model");
const data = require("./data.json");

mongoose.connect(process.env.MONGO_URI).then(async () => {
  await Finance.deleteMany();
  await Finance.insertMany(data);
  console.log("Done");
  process.exit();
});

