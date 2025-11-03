import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

export const verifySupabaseToken = async (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader) return res.status(401).json({ error: 'Token no proporcionado' })

  const token = authHeader.split(' ')[1]
  try {
    // validar el token con Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token)

    if (error || !user) {
      console.error('Error verificando token:', error?.message)
      return res.status(401).json({ error: 'Token inválido o expirado' })
    }

    // Token válido
    req.user = user
    next()
  } catch (err) {
    console.error('Error en verificación:', err)
    return res.status(401).json({ error: 'Token inválido o expirado' })
  }
}
