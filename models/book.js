const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  comments: { type: [String], default: [] }
}, { versionKey: false });
module.exports = mongoose.model('Book', schema);
