import { createClient } from '@supabase/supabase-js';
import logger from '../utils/logger.js';

const supabaseAuth = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export const register = async (req, res) => {
  const supabase = supabaseAuth;
  const { email, password, nombre, apellido, universidad, carrera } = req.body;

  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nombre, apellido, universidad, carrera }
      }
    });

    if (authError) {
      logger.error('Error de autenticación en registro:', authError);
      return res.status(400).json({ error: authError.message || authError });
    }

    const user = authData?.user;
    logger.info('Usuario Creado:', user?.id);

    if (!user || !user.id) {
      logger.error('No se obtuvo user.id tras signUp:', authData);
      return res.status(500).json({ error: 'No se obtuvo user.id tras signUp' });
    }
    
    const { data: inserted, error: insertError } = await supabase
      .from('usuario')
      .insert([{
        id_usuario: user.id,
        nombre,
        apellido,
        universidad,
        carrera,
        fecha_registro: new Date()
      }])
      .select();

    if (insertError) {
      logger.error('Error insertando en tabla usuario:', insertError);
      return res.status(500).json({ error: insertError.message || insertError });
    }

    logger.info('Usuario insertado en tabla usuario:', inserted);

    return res.status(201).json({
      message: 'Usuario registrado exitosamente',
      user,
      profile: inserted?.[0] ?? null
    });
  } catch (err) {
    logger.error('Register controller exception:', err);
    return res.status(500).json({ error: err.message || err });
  }
};

export const login = async (req, res) => {
  const supabase = supabaseAuth;
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    const { user, session } = data;

    if (!session) {
      return res.status(401).json({ error: 'No se generó sesión, revisa el email o confirmación.' });
    }

    return res.status(200).json({
      message: 'Inicio de sesión exitoso',
      user,
      token: session.access_token,
      refresh_token: session.refresh_token,
      expires_in: session.expires_in
    });
  } catch (error) {
    logger.error('Error en login:', error.message);
    res.status(400).json({ error: error.message });
  }
};

export const actualizarEmail = async (req, res) => {
  const supabase = supabaseAuth;
  const { nuevoEmail } = req.body;
  const token = req.headers.authorization?.split(" ")[1];

  try {
    const { error: sessionError } = await supabase.auth.setSession({
      access_token: token,
      refresh_token: token,
    });

    if (sessionError) throw sessionError;

    const { data, error } = await supabase.auth.updateUser({ email: nuevoEmail });

    if (error) throw error;

    res.status(200).json({
      message: "Correo actualizado. Revisa tu bandeja para confirmar el cambio.",
      data,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};


export const cambiarPassword = async (req, res) => {
  const supabase = supabaseAuth;
  const { email } = req.body;

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "http://localhost:5173/nueva-password",
    });

    if (error) {
      logger.error("Error al enviar correo:", error);
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({
      message: "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.",
    });
  } catch (err) {
    logger.error("cambiarPassword error:", err);
    return res.status(500).json({ error: "Error interno del servidor" });
  }
};

export const nuevaPassword = async (req, res) => {
  const supabase = supabaseAuth;
  const { token, newPassword } = req.body;

  try {
    const { error: sessionError } = await supabase.auth.setSession({
      access_token: token,
      refresh_token: token,
    });

    if (sessionError) {
      logger.error("Error al establecer sesión:", sessionError);
      return res.status(401).json({ error: "Token inválido o expirado" });
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      logger.error("Error al actualizar contraseña:", updateError);
      return res.status(400).json({ error: updateError.message });
    }

    return res.status(200).json({ message: "Contraseña actualizada exitosamente" });
  } catch (err) {
    logger.error("resetPassword error:", err);
    return res.status(500).json({ error: "Error interno del servidor" });
  }
};

