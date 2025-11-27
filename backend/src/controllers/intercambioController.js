export const crearIntercambio = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { id_usuario_solicitante, id_usuario_duenio, id_libro, comentario_final } = req.body;

    if (id_usuario_solicitante === id_usuario_duenio) {
      return res.status(400).json({ error: "No puedes solicitar tu propio libro." });
    }

    const { data: libro, error: libroError } = await supabase
      .from('libro')
      .select('disponible')
      .eq('id_libro', id_libro)
      .single();
    if (libroError) throw libroError;
    if (!libro || !libro.disponible) {
      return res.status(400).json({ error: "El libro no está disponible para intercambio." });
    }

    const { data: existente, error: checkError } = await supabase
      .from('intercambio')
      .select('id_intercambio')
      .eq('id_usuario_solicitante', id_usuario_solicitante)
      .eq('id_libro', id_libro)
      .eq('estado', 'pendiente')
      .maybeSingle();
    if (checkError) throw checkError;
    if (existente) {
      return res.status(400).json({ error: 'Ya tienes una solicitud pendiente para este libro.' });
    }

    const { data, error } = await supabase
      .from('intercambio')
      .insert([{
        id_usuario_solicitante,
        id_usuario_duenio,
        id_libro,
        comentario_final,
        estado: "pendiente",
        fecha_solicitud: new Date()
      }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error) {
    console.error('Error al crear intercambio:', error);
    res.status(500).json({ error: error.message });
  }
};

export const obtenerSolicitudesEnviadas = async (req, res) => {
  const supabase = req.supabase;
  const { usuario } = req.query;

  try {
    const { data, error } = await supabase
      .from('intercambio')
      .select(`
        *,
        libro:libro!intercambio_id_libro_fkey(titulo, autor, disponible)
      `)
      .eq('id_usuario_solicitante', usuario)
      .order('fecha_solicitud', { ascending: false });

    if (error) throw error;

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

export const obtenerSolicitudesRecibidas = async (req, res) => {
  const supabase = req.supabase;
  const { usuario } = req.query;

  try {
    const { data, error } = await supabase
      .from('intercambio')
      .select(`
        *,
        libro:libro!intercambio_id_libro_fkey(titulo, autor, disponible),
        solicitante:usuario!intercambio_id_usuario_solicitante_fkey(nombre, apellido)
      `)
      .eq('id_usuario_duenio', usuario)
      .order('fecha_solicitud', { ascending: false });

    if (error) throw error;

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const actualizarEstadoIntercambio = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params;
  const { estado } = req.body;

  try {
    // 1) Obtener intercambio
    const { data: intercambio, error: getError } = await supabase
      .from('intercambio')
      .select('*')
      .eq('id_intercambio', id)
      .single();
    if (getError) throw getError;
    if (!intercambio) return res.status(404).json({ error: "Intercambio no encontrado." });

    // 2) Permisos
    if (req.user.id !== intercambio.id_usuario_duenio) {
      return res.status(403).json({ error: "No autorizado para modificar esta solicitud." });
    }

    // 3) Validar estado
    if (!["aceptada", "rechazada"].includes(estado)) {
      return res.status(400).json({ error: "Estado inválido." });
    }

    let createdChat = null;

    if (estado === "aceptada") {
      // 4) Marcar libro como no disponible
      const { error: updLibroErr } = await supabase
        .from('libro')
        .update({ disponible: false })
        .eq('id_libro', intercambio.id_libro);
      if (updLibroErr) throw updLibroErr;

      // 5) Buscar chat existente entre ambos usuarios
      const { data: chatExistente, error: chatExistErr } = await supabase
        .from("chat")
        .select("id_chat, id_usuario_1, id_usuario_2")
        .or(
          `and(id_usuario_1.eq.${intercambio.id_usuario_solicitante},id_usuario_2.eq.${intercambio.id_usuario_duenio}),and(id_usuario_1.eq.${intercambio.id_usuario_duenio},id_usuario_2.eq.${intercambio.id_usuario_solicitante})`
        )
        .maybeSingle();

      if (chatExistErr) throw chatExistErr;

      if (!chatExistente) {
        // 6) Crear chat y obtener el registro creado
        const { data: newChat, error: insertChatErr } = await supabase
          .from("chat")
          .insert([{
            id_usuario_1: intercambio.id_usuario_solicitante,
            id_usuario_2: intercambio.id_usuario_duenio
          }])
          .select()
          .single();
        if (insertChatErr) throw insertChatErr;
        createdChat = newChat;
      } else {
        createdChat = chatExistente;
      }
    }

    // 7) Actualizar estado del intercambio y devolver resultado junto al chat (si aplica)
    const { data, error } = await supabase
      .from('intercambio')
      .update({ estado })
      .eq('id_intercambio', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      intercambio: data,
      chat: createdChat // null si no se creó ni existía (por ejemplo en 'rechazada')
    });
  } catch (error) {
    console.error("actualizarEstadoIntercambio error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const cancelarIntercambio = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params;

  try {
    const { data: intercambio, error: getError } = await supabase
      .from('intercambio')
      .select('*')
      .eq('id_intercambio', id)
      .single();
    if (getError) throw getError;

    if (req.user.id !== intercambio.id_usuario_solicitante) {
      return res.status(403).json({ error: "No autorizado para cancelar esta solicitud." });
    }

    if (intercambio.estado !== "pendiente") {
      return res.status(400).json({ error: "Solo se pueden cancelar solicitudes pendientes." });
    }

    const { data, error } = await supabase
      .from('intercambio')
      .update({ estado: "cancelada" })
      .eq('id_intercambio', id)
      .select();

    if (error) throw error;
    res.json({ message: "Solicitud cancelada correctamente", data: data[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};