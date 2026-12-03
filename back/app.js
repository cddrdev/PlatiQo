const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./config/db');
const stripeWebhook = require('./controllers/stripeWebhookController');

const app = express();

app.post('/webhook', express.raw({ type: '*/*' }), stripeWebhook);
app.use(cors());
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/uploads-platos', express.static(path.join(__dirname, 'uploads-platos')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/categorias', require('./routes/categories'));
app.use('/api/platos', require('./routes/platos'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/resenas', require('./routes/resenaRoutes'));
app.use('/api/pedidos', require('./routes/pedidos'));
app.use('/api/pagos', require('./routes/pagos'));
app.use('/api/kitchen', require('./routes/kitchen'));
app.use('/api/camareros', require('./routes/camareros'));
app.use('/api/ia', require('./routes/ia'));
app.use('/api/reservas', require('./routes/reservas'));

app.get('/api/ping', async (req, res) => {
  try {
    const result = await db.query('SELECT NOW()');
    res.json({ now: result.rows[0].now });
  } catch {
    res.status(500).json({ message: 'DB ping error' });
  }
});

module.exports = app;
