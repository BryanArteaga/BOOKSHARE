import express from 'express'
import supabase from './db.js'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

app.get('/', (req, res) => {
  res.send('Servidor Express activo y listo!')
})

async function testConnection() {
  try {
    const { data, error } = await supabase.from('pg_catalog.pg_tables').select('*').limit(1)
    if (error) console.warn('⚠️ Conectado a Supabase, pero no hay tablas aún')
    else console.log('✅ Conectado a Supabase, datos de prueba:', data)
  } catch (err) {
    console.error('❌ Error conectando a Supabase:', err.message)
  }
}

testConnection()

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`)
})
