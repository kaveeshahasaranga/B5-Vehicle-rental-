require('dotenv').config();
const app = require('./app');

const port = Number(process.env.PORT) || 3001;
app.listen(port, '127.0.0.1', () => {
  console.log(`Rentora API listening on port ${port}`);
});
