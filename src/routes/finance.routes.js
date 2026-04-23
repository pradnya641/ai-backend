const express = require("express");
const router = express.Router();

const { addFinance, getFinance } = require("../controllers/finance.controller");

router.post("/", addFinance);
router.get("/", getFinance);

module.exports = router;

