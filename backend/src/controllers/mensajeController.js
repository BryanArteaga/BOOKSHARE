import supabase from '../config/db.js';

// Crear un mensaje en un chat
export const crearMensaje = async (req, res) => {
  try {
    const { id_chat, id_usuario, contenido } = req.body;

    const { data, error } = await supabase
      .from('mensaje')
      .insert([{ id_chat, id_usuario, contenido }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error) {
    console.error('Error al crear mensaje:', error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los mensajes de un chat
export const obtenerMensajesPorChat = async (req, res) => {
  try {
    const { id_chat } = req.params;

    const { data, error } = await supabase
      .from('mensaje')
      .select('*')
      .eq('id_chat', id_chat)
      .order('enviado_en', { ascending: true });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar un mensaje
export const eliminarMensaje = async (req, res) => {
  try {
    const { id_mensaje } = req.params;

    const { error } = await supabase
      .from('mensaje')
      .delete()
      .eq('id_mensaje', id_mensaje);

    if (error) throw error;
    res.json({ message: 'Mensaje eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
