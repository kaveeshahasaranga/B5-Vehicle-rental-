const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const legacyRoutes = require('./routes/legacyRoutes');
const v1Routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.use('/api', legacyRoutes);
app.use('/api/v1', v1Routes);

app.use(errorHandler);
module.exports = app;
