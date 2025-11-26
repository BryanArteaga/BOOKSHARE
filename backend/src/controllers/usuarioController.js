import { createClient } from '@supabase/supabase-js';

export const obtenerUsuarioId = async (req, res) => {
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  const { id } = req.params;

  if (!id) return res.status(400).json({ error: 'ID de usuario requerido.' });

  try {
    // 1. Buscar datos de usuario
    const { data: usuario, error: errorUsuario } = await supabase
      .from('usuario')
      .select('*')
      .eq('id_usuario', id.trim())
      .maybeSingle();

    if (errorUsuario) throw errorUsuario;

    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });

    // 2. Buscar datos de Auth (correo)
    const { data: { user }, error: errorAuth } = await supabase.auth.admin.getUserById(id.trim());

    if (errorAuth) throw errorAuth;

    // Retornar ambos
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
