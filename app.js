
const express = require('express');
const path = require('path');
const cors = require('cors');
const api = require('./routes/api');

const app = express();

app.use(cors({ optionsSuccessStatus: 200 }));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/books', api);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

module.exports = app;
