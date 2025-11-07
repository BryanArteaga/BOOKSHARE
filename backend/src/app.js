import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import router from './routes/index.js';
import { iniciarRealtimeMensajes } from './service/realtimeService.js';

dotenv.config();

const app = express();

app.use(cors());

app.use(express.json());

//todas las rutas
app.use('/api', router);
app.get('/', (req, res) => res.send('Servidor Express activo'));

if (process.env.NODE_ENV !== 'test') {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);

        iniciarRealtimeMensajes();
    });
}

export default app;