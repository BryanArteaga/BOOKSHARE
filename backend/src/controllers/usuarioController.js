import supabase from '../config/db.js';

//Obtener perfil del usuario autenticado
export const obtenerUsuarioId = async (req, res) => {
  const { id } = req.params;

  try {
    const { data, error } = await supabase
      .from('usuario')
      .select('*')
      .eq('id_usuario', id)
      .single();

    if (error) throw error;

    res.status(200).json(data);
  } catch (error) {
    res.status(404).json({ error: error.message || 'Usuario no encontrado o no autorizado' });
  }
};

//Actualizar perfil
export const actualizarUsuario = async (req, res) => {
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

// ❌ Eliminar perfil (opcional)
export const eliminarUsuario = async (req, res) => {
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

//endpoint para guardar token FCM
export const guardarTokenFCM = async (req, res) => {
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
