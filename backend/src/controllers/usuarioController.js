import supabase from '../config/db.js';

// Obtener usuarios
export const obtenerUsuarios = async (req, res) => {
  const { data, error } = await supabase.from('usuario').select('*');
  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

// Crear usuario
export const crearUsuario = async (req, res) => {
  const { nombre, apellido, universidad, carrera } = req.body;
  const { data, error } = await supabase
    .from('usuario')
    .insert([{ nombre, apellido, universidad, carrera }])
    .select();

  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
};

// Obtener usuario por ID
export const obtenerUsuarioId = async (req, res) => {
  const { id } = req.params;
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .eq('id_usuario', id)
    .single();

  if (error) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json(data);
};

// Actualizar usuario
export const actualizarUsuario = async (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, universidad, carrera } = req.body;

  const { data, error } = await supabase
    .from('usuario')
    .update({ nombre, apellido, universidad, carrera })
    .eq('id_usuario', id)
    .select();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

// Eliminar usuario
export const eliminarUsuario = async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase.from('usuario').delete().eq('id_usuario', id);

  if (error) return res.status(400).json({ error: error.message });
  res.json({ message: 'Usuario eliminado correctamente' });
};
