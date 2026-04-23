const mongoose = require("mongoose");

const financeSchema = new mongoose.Schema({
  company: {
    type: String,
    required: true
  },
  revenue: {
    type: String
  },
  profit: {
    type: String
  },
  year: {
    type: Number
  }
}, { timestamps: true });

module.exports = mongoose.model("Finance", financeSchema);
