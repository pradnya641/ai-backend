const express = require("express");
const router = express.Router();

const { createNote, getNotes } = require("../controllers/note.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.post("/", authMiddleware, createNote);
router.get("/", authMiddleware, getNotes);

module.exports = router;

