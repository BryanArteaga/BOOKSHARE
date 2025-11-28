import { createClient } from '@supabase/supabase-js';

export const obtenerUsuarioId = async (req, res) => {
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  const { id } = req.params;

  if (!id) return res.status(400).json({ error: 'ID de usuario requerido.' });

  try {
    const { data: usuario, error: errorUsuario } = await supabase
      .from('usuario')
      .select('*')
      .eq('id_usuario', id.trim())
      .maybeSingle();

    if (errorUsuario) throw errorUsuario;

    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });

    const { data: { user }, error: errorAuth } = await supabase.auth.admin.getUserById(id.trim());

    if (errorAuth) throw errorAuth;

    const result = {
      ...usuario,
      email: user?.email || ''
    };

    res.status(200).json(result);

  } catch (error) {
    res.status(500).json({ error: error.message || 'Error al obtener usuario' });
  }
};

export const actualizarUsuario = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params;
  const { nombre, apellido, universidad, carrera } = req.body;

  try {
    const { data, error } = await supabase
      .from('usuario')
      .update({ nombre, apellido, universidad, carrera })
      .eq('id_usuario', id)
      .select()
      .single();

    if (error) throw error;

    res.status(200).json({
      message: 'Usuario actualizado correctamente',
      usuario: data
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const eliminarUsuario = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params;

  try {
    const { error } = await supabase
      .from('usuario')
      .delete()
      .eq('id_usuario', id);

    if (error) throw error;

    res.status(200).json({ message: 'Usuario eliminado correctamente' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const guardarTokenFCM = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params;
  const { token } = req.body;

  if (!token) return res.status(400).json({ error: "Token FCM requerido." });

  const { error } = await supabase
    .from("usuario")
    .update({ fcm_token: token })
    .eq("id_usuario", id);

  if (error) return res.status(500).json({ error: error.message });

  res.json({ message: "Token FCM guardado correctamente." });
};

export const obtenerPerfilConCalificaciones = async (req, res) => {
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  const { id } = req.params;

  if (!id) return res.status(400).json({ error: 'ID de usuario requerido.' });

  try {
    const { data: usuario, error: errorUsuario } = await supabase
      .from('usuario')
      .select('*')
      .eq('id_usuario', id.trim())
      .maybeSingle();

    if (errorUsuario) throw errorUsuario;
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });

    const { data: { user }, error: errorAuth } = await supabase.auth.admin.getUserById(id.trim());
    if (errorAuth) throw errorAuth;

    const { data: calificaciones, error: errorCal } = await supabase
      .from('calificacion')
      .select(`
        *,
        calificador:usuario!calificacion_id_usuario_calificador_fkey(
          nombre,
          apellido,
          universidad
        ),
        intercambio:intercambio!calificacion_id_intercambio_fkey(
          tipo_transaccion,
          fecha_solicitud,
          libro:libro!intercambio_id_libro_fkey(titulo, autor, foto_url)
        )
      `)
      .eq('id_usuario_calificado', id)
      .order('fecha', { ascending: false });

    if (errorCal) throw errorCal;

    const totalCalificaciones = calificaciones?.length || 0;
    const promedioCalificaciones = usuario.reputacion || 0;

    const distribucion = {
      cinco: calificaciones?.filter(c => c.puntaje === 5).length || 0,
      cuatro: calificaciones?.filter(c => c.puntaje === 4).length || 0,
      tres: calificaciones?.filter(c => c.puntaje === 3).length || 0,
      dos: calificaciones?.filter(c => c.puntaje === 2).length || 0,
      uno: calificaciones?.filter(c => c.puntaje === 1).length || 0
    };

    res.status(200).json({
      usuario: {
        ...usuario,
        email: user?.email || ''
      },
      calificaciones: calificaciones || [],
      estadisticas: {
        total: totalCalificaciones,
        promedio: promedioCalificaciones,
        distribucion
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message || 'Error al obtener perfil' });
  }
};