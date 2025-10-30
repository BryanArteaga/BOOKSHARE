import express from 'express';
import supabase from './config/db.js';
import dotenv from 'dotenv';
import router from './routes/index.js';

dotenv.config();

const app = express();
app.use(express.json());

//todas las rutas
app.use('/api', router);


app.get('/', (req, res) => res.send('Servidor Express activo'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Servidor corriendo en http://localhost:${PORT}`));
