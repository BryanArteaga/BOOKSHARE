
export const crearCalificacion = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { puntaje, comentario, fecha, id_intercambio, id_usuario_calificado, id_usuario_calificador } = req.body
    const { data, error } = await supabase
      .from('calificacion')
      .insert([{ puntaje, comentario, fecha, id_intercambio, id_usuario_calificado, id_usuario_calificador }])
      .select()
    if (error) throw error
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const obtenerCalificacion = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { data, error } = await supabase.from('calificacion').select('*')
    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const obtenerCalificacionPorId = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params
  try {
    const { data, error } = await supabase.from('calificacion').select('*').eq('id_calificacion', id).single()
    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const actualizarCalificacion = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params
  try {
    const { data, error } = await supabase.from('calificacion').update(req.body).eq('id_calificacion', id).select()
    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const borrarCalificacion = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params
  try {
    const { error } = await supabase.from('calificacion').delete().eq('id_calificacion', id)
    if (error) throw error
    res.json({ message: 'Calificacion eliminada correctamente' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
