require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const productRoutes = require('./routes/productRoutes');

const app = express();
const PORT = Number(process.env.PORT || 5000);
const MONGO_URI = process.env.MONGO_URI;
const CLIENT_ORIGINS = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((origin) => origin.trim());

app.locals.useMemoryStore = false;
app.locals.memoryProducts = [];

app.use(cors({
  origin: CLIENT_ORIGINS,
}));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: app.locals.useMemoryStore ? 'memory' : 'mongodb',
  });
});

app.use('/api/products', productRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

async function start() {
  if (MONGO_URI) {
    try {
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
      console.log('StockFlow database connected.');
    } catch (error) {
      console.warn(`MongoDB unavailable; using memory storage: ${error.message}`);
      app.locals.useMemoryStore = true;
    }
  } else {
    console.warn('MONGO_URI is not set; using memory storage.');
    app.locals.useMemoryStore = true;
  }

  app.listen(PORT, () => {
    console.log(`StockFlow backend running at http://localhost:${PORT}`);
  });
}

start();
