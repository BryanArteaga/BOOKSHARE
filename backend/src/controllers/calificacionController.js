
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

export const validarCalificacion = async (req, res) => {
  const supabase = req.supabase;
  const { id_intercambio, id_usuario_calificado } = req.body;
  const userId = req.user.id;

  try {
    const { data: intercambio, error: intercambioError } = await supabase
      .from('intercambio')
      .select('*')
      .eq('id_intercambio', id_intercambio)
      .single();

    if (intercambioError) throw intercambioError;
    if (!intercambio) {
      return res.status(404).json({ 
        valida: false, 
        error: 'Intercambio no encontrado' 
      });
    }

    const esParticipante = 
      String(intercambio.id_usuario_duenio) === String(userId) ||
      String(intercambio.id_usuario_solicitante) === String(userId);

    if (!esParticipante) {
      return res.status(403).json({ 
        valida: false, 
        error: 'No eres parte de este intercambio' 
      });
    }

    if (intercambio.estado !== 'completada') {
      return res.status(400).json({ 
        valida: false, 
        error: 'Solo puedes calificar intercambios completados' 
      });
    }

    if (String(userId) === String(id_usuario_calificado)) {
      return res.status(400).json({ 
        valida: false, 
        error: 'No puedes calificarte a ti mismo' 
      });
    }

    const esDuenio = String(intercambio.id_usuario_duenio) === String(userId);
    const idCorrecto = esDuenio 
      ? intercambio.id_usuario_solicitante 
      : intercambio.id_usuario_duenio;

    if (String(id_usuario_calificado) !== String(idCorrecto)) {
      return res.status(400).json({ 
        valida: false, 
        error: 'Usuario a calificar incorrecto' 
      });
    }

    const { data: existente, error: checkError } = await supabase
      .from('calificacion')
      .select('id_calificacion')
      .eq('id_intercambio', id_intercambio)
      .eq('id_usuario_calificador', userId)
      .maybeSingle();

    if (checkError) throw checkError;
    if (existente) {
      return res.status(400).json({ 
        valida: false, 
        error: 'Ya has calificado este intercambio' 
      });
    }

    res.json({ valida: true });

  } catch (error) {
    console.error('Error validando calificación:', error);
    res.status(500).json({ error: error.message });
  }
};

export const obtenerCalificacionesUsuario = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params;

  try {
    const { data, error } = await supabase
      .from('calificacion')
      .select(`
        *,
        calificador:usuario!calificacion_id_usuario_calificador_fkey(
          id_usuario,
          nombre,
          apellido,
          universidad
        ),
        intercambio:intercambio!calificacion_id_intercambio_fkey(
          tipo_transaccion,
          fecha_solicitud,
          libro:libro!intercambio_id_libro_fkey(
            titulo,
            autor,
            foto_url
          )
        )
      `)
      .eq('id_usuario_calificado', id)
      .order('fecha', { ascending: false });

    if (error) throw error;

    const totalCalificaciones = data.length;
    const promedioCalificaciones = totalCalificaciones > 0
      ? (data.reduce((sum, cal) => sum + parseFloat(cal.puntaje), 0) / totalCalificaciones).toFixed(2)
      : 0;

    const distribucion = {
      cinco: data.filter(c => c.puntaje === 5).length,
      cuatro: data.filter(c => c.puntaje === 4).length,
      tres: data.filter(c => c.puntaje === 3).length,
      dos: data.filter(c => c.puntaje === 2).length,
      uno: data.filter(c => c.puntaje === 1).length
    };

    res.json({
      calificaciones: data,
      estadisticas: {
        total: totalCalificaciones,
        promedio: parseFloat(promedioCalificaciones),
        distribucion
      }
    });

  } catch (error) {
    console.error('Error al obtener calificaciones del usuario:', error);
    res.status(500).json({ error: error.message });
  }
};