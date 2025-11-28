import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import router from './routes/index.js';
import { iniciarRealtime } from './service/realtimeService.js';

dotenv.config();

const app = express();

app.use(cors({
  origin: "*",
  methods: "GET,POST,PUT,DELETE,PATCH",
  credentials: true
}));


app.use(express.json());

app.use('/api', router);
app.get('/', (req, res) => res.send('Servidor Express activo'));

if (process.env.NODE_ENV !== 'test') {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Servidor corriendo servidor:${PORT}`);
        iniciarRealtime();
    });
}

export default app;