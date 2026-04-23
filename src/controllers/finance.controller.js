const Finance = require("../models/finance.model");

// add data manually
exports.addFinance = async (req, res) => {
  try {
    const data = await Finance.create(req.body);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// get all data
exports.getFinance = async (req, res) => {
  try {
    const data = await Finance.find();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
