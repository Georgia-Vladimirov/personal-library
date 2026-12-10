require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const port = process.env.PORT || 3000;
async function start() {
  if (!process.env.DB) throw new Error('Укажите DB в .env');
  await mongoose.connect(process.env.DB);
  app.listen(port, () => console.log(`Personal Library: http://localhost:${port}`));
}
if (require.main === module) start().catch(err => { console.error(err); process.exit(1); });
module.exports = app;
