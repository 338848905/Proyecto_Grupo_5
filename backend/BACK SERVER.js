require('dotenv').config();

if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET en el archivo .env. Copia .env.example a .env y configura las variables.');
  process.exit(1);
}

const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const autenticar = require('./middleware/auth');
const { noEncontrada, manejarError } = require('./middleware/errors');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors({
  origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true
}));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req,res) => res.json({ mensaje: 'API INVENTRA funcionando.', version: '1.0.0' }));
app.get('/api/health', async (req,res,next) => {
  try {
    await db.query('SELECT 1');
    res.json({ estado: 'ok', base_datos: 'conectada' });
  } catch(e) { next(e); }
});

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api', autenticar);
app.use('/api/usuarios', require('./routes/users.routes'));
app.use('/api', require('./routes/catalog.routes'));
app.use('/api', require('./routes/transactions.routes'));
app.use('/api/inventario', require('./routes/inventory.routes'));
app.use('/api/reportes', require('./routes/reports.routes'));

app.use(noEncontrada);
app.use(manejarError);

async function iniciar() {
  try {
    await db.query('SELECT 1');
    app.listen(PORT, () => console.log(`INVENTRA API escuchando en http://localhost:${PORT}`));
  } catch (error) {
    console.error('No se pudo conectar con MySQL:', error.message);
    process.exit(1);
  }
}

iniciar();
