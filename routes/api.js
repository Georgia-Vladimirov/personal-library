const express = require('express');
const mongoose = require('mongoose');
const Book = require('../models/book');
const router = express.Router();

function bookView(book, withComments) {
  const result = { _id: String(book._id), title: book.title };
  if (withComments) result.comments = book.comments || [];
  else result.commentcount = (book.comments || []).length;
  return result;
}

router.route('/')
.post(async (req,res) => {
  const title = req.body && req.body.title;
  if (!title || !String(title).trim()) return res.send('missing required field title');
  try {
    const book = await Book.create({ title: String(title).trim(), comments: [] });
    res.json({ _id: String(book._id), title: book.title });
  } catch (e) { res.status(500).send('could not add book'); }
})
.get(async (_req,res) => {
  try {
    const books = await Book.find({}).sort({ _id: 1 }).lean();
    res.json(books.map(book => bookView(book, false)));
  } catch (e) { res.status(500).json({ error: 'could not retrieve books' }); }
})
.delete(async (_req,res) => {
  try {
    await Book.deleteMany({});
    res.send('complete delete successful');
  } catch (e) { res.status(500).send('could not delete books'); }
});

router.route('/:id')
.get(async (req,res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.send('no book exists');
  try {
    const book = await Book.findById(req.params.id).lean();
    if (!book) return res.send('no book exists');
    res.json(bookView(book, true));
  } catch (e) { res.send('no book exists'); }
})
.post(async (req,res) => {
  const comment = req.body && req.body.comment;
  if (comment === undefined || comment === null || !String(comment).trim())
    return res.send('missing required field comment');
  if (!mongoose.isValidObjectId(req.params.id)) return res.send('no book exists');
  try {
    const book = await Book.findByIdAndUpdate(req.params.id,
      { $push: { comments: String(comment) } }, { new: true }).lean();
    if (!book) return res.send('no book exists');
    res.json(bookView(book, true));
  } catch (e) { res.send('no book exists'); }
})
.delete(async (req,res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.send('no book exists');
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.send('no book exists');
    res.send('delete successful');
  } catch (e) { res.send('no book exists'); }
});
module.exports = router;
