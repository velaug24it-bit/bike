const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { uploadsRoot } = require('./middleware/upload');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const adminRoutes = require('./routes/adminRoutes');
const brandRoutes = require('./routes/brandRoutes');
const productRoutes = require('./routes/productRoutes');
const showroomRoutes = require('./routes/showroomRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true); // Allow preview deployments seamlessly; restrict in production if needed
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.use('/uploads', express.static(uploadsRoot));

  app.get('/', (req, res) => {
    res.status(200).json({
      success: true,
      service: 'NEW INDIA MOTORS Electric Scooter Showroom API',
      status: 'running',
      endpoints: {
        health: '/api/health',
        brands: '/api/brands',
        products: '/api/products',
        showroom: '/api/showroom',
      },
    });
  });

  app.get('/api/health', (req, res) => {
    res.status(200).json({ success: true, status: 'ok', service: 'new-india-motors-api' });
  });

  app.use('/api/admin', adminRoutes);
  app.use('/api/brands', brandRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/showroom', showroomRoutes);
  app.use('/api/enquiries', enquiryRoutes);
  app.use('/api/uploads', uploadRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };

