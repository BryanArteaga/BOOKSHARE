
export const crearIntercambio = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { id_usuario_solicitante, id_usuario_duenio, id_libro, comentario_final } = req.body;

    const { data, error } = await supabase
      .from('intercambio')
      .insert([{
        id_usuario_solicitante,
        id_usuario_duenio,
        id_libro,
        comentario_final,
        estado: "pendiente",
      }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error) {
    console.error('Error al crear intercambio:', error);
    res.status(500).json({ error: error.message });
  }
};

export const obtenerIntercambios = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { usuario, titulo } = req.query;

    if (!usuario) {
      return res.status(400).json({ error: 'Debe especificar el id del usuario.' });
    }

    let { data, error } = await supabase
      .from('intercambio')
      .select(`
        id_intercambio,
        estado,
        fecha_solicitud,
        comentario_final,
        libro:libro!intercambio_id_libro_fkey(titulo, autor),
        usuario_solicitante:usuario!intercambio_id_usuario_solicitante_fkey(nombre, apellido),
        usuario_duenio:usuario!intercambio_id_usuario_duenio_fkey(nombre, apellido)
      `)
      .or(`id_usuario_solicitante.eq.${usuario},id_usuario_duenio.eq.${usuario}`)
      .order('fecha_solicitud', { ascending: false });

    if (error) throw error;

    if (titulo) {
      data = data.filter((i) =>
        i.libro.titulo.toLowerCase().includes(titulo.toLowerCase())
      );
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const obtenerIntercambioPorId = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('intercambio')
      .select('*')
      .eq('id_intercambio', id)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const actualizarEstadoIntercambio = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { id } = req.params;
    const { estado, comentario_final } = req.body;

    const { data, error } = await supabase
      .from('intercambio')
      .update({ estado, comentario_final })
      .eq('id_intercambio', id)
      .select();

    if (error) throw error;
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const eliminarIntercambio = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('intercambio')
      .delete()
      .eq('id_intercambio', id);

    if (error) throw error;
    res.json({ message: 'Intercambio eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
