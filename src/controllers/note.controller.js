const Note = require("../models/note.model");

exports.createNote = async (req, res) => {
  try {
    const note = await Note.create({
      user: req.user.id,
      content: req.body.content
    });

    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getNotes = async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id });

    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
