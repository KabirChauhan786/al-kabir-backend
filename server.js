// AL KABIR — Server entrypoint
require('dotenv').config();

const express = require('express');
const path = require('path');

const { router: adminAuthRouter } = require('./routes/admin');
const productsRouter = require('./routes/products');
const ordersRouter = require('./routes/orders');
const customersRouter = require('./routes/customers');

const app = express();

app.use(express.json());

// Storefront + admin dashboard are static files served from /public.
// Same origin as the API, so there's no CORS setup needed.
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/admin', adminAuthRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/customers', customersRouter);

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/admin/index.html'));
});

app.get('/health', (req, res) => res.json({ ok: true, service: 'AL KABIR backend' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AL KABIR server running on http://localhost:${PORT}`);
  console.log(`Admin dashboard: http://localhost:${PORT}/admin`);
});
