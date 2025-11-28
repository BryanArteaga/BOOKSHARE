export const crearIntercambio = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { 
      id_usuario_solicitante, 
      id_usuario_duenio, 
      id_libro, 
      comentario_final,
      tipo_transaccion = 'intercambio' // 👈 NUEVO: valor por defecto
    } = req.body;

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
      return res.status(400).json({ error: "El libro no está disponible." });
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

    // 👇 ACTUALIZADO: incluir tipo_transaccion
    const { data, error } = await supabase
      .from('intercambio')
      .insert([{
        id_usuario_solicitante,
        id_usuario_duenio,
        id_libro,
        comentario_final,
        tipo_transaccion, // 👈 NUEVO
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
  const supabase = req.supabase
  const { usuario } = req.query
  try {
    const { data, error } = await supabase
      .from("intercambio")
      .select(`
        *,
        libro:libro!intercambio_id_libro_fkey(titulo, autor, disponible)
      `)
      .eq("id_usuario_solicitante", usuario)
      .order("fecha_solicitud", { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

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
  const supabase = req.supabase
  const { usuario } = req.query
  try {
    const { data, error } = await supabase
      .from("intercambio")
      .select(`
        *,
        libro:libro!intercambio_id_libro_fkey(titulo, autor, disponible),
        solicitante:usuario!intercambio_id_usuario_solicitante_fkey(nombre, apellido)
      `)
      .eq("id_usuario_duenio", usuario)
      .order("fecha_solicitud", { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const actualizarEstadoIntercambio = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params;
  const { estado } = req.body;

  try {
    const { data: intercambio, error: getError } = await supabase
      .from('intercambio')
      .select('*')
      .eq('id_intercambio', id)
      .single();
    if (getError) throw getError;
    if (!intercambio) return res.status(404).json({ error: "Intercambio no encontrado." });

    if (req.user.id !== intercambio.id_usuario_duenio) {
      return res.status(403).json({ error: "No autorizado." });
    }

    if (!["aceptada", "rechazada"].includes(estado)) {
      return res.status(400).json({ error: "Estado inválido." });
    }

    let createdChat = null;

    if (estado === "aceptada") {
      // 👇 SOLO marcar como no disponible (no cambiar dueño aún)
      const { error: updLibroErr } = await supabase
        .from('libro')
        .update({ disponible: false })
        .eq('id_libro', intercambio.id_libro);
      if (updLibroErr) throw updLibroErr;

      // Crear o buscar chat
      const { data: chatExistente, error: chatExistErr } = await supabase
        .from("chat")
        .select("id_chat, id_usuario_1, id_usuario_2")
        .or(
          `and(id_usuario_1.eq.${intercambio.id_usuario_solicitante},id_usuario_2.eq.${intercambio.id_usuario_duenio}),and(id_usuario_1.eq.${intercambio.id_usuario_duenio},id_usuario_2.eq.${intercambio.id_usuario_solicitante})`
        )
        .maybeSingle();

      if (chatExistErr) throw chatExistErr;

      if (!chatExistente) {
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

    const { data, error } = await supabase
      .from('intercambio')
      .update({ estado })
      .eq('id_intercambio', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      intercambio: data,
      chat: createdChat
    });
  } catch (error) {
    console.error("actualizarEstadoIntercambio error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const completarIntercambio = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params;

  try {
    const { data: intercambio, error: getError } = await supabase
      .from('intercambio')
      .select('*')
      .eq('id_intercambio', id)
      .single();
    if (getError) throw getError;
    if (!intercambio) return res.status(404).json({ error: "Intercambio no encontrado." });

    // Solo el dueño original puede completar
    if (req.user.id !== intercambio.id_usuario_duenio) {
      return res.status(403).json({ error: "No autorizado." });
    }

    if (intercambio.estado !== 'aceptada') {
      return res.status(400).json({ error: "Solo se pueden completar intercambios aceptados." });
    }

    // 👇 LÓGICA SEGÚN TIPO
    if (intercambio.tipo_transaccion === 'intercambio') {
      // INTERCAMBIO: cambiar dueño del libro
      const { error: cambiarDuenioErr } = await supabase
        .from('libro')
        .update({ 
          id_usuario: intercambio.id_usuario_solicitante,
          disponible: false // El nuevo dueño decide cuándo publicarlo
        })
        .eq('id_libro', intercambio.id_libro);
      
      if (cambiarDuenioErr) throw cambiarDuenioErr;
    } 
    // PRÉSTAMO: el libro sigue siendo del dueño original (disponible = false)

    // Marcar como completada
    const { data, error } = await supabase
      .from('intercambio')
      .update({ estado: 'completada' })
      .eq('id_intercambio', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: "Intercambio completado exitosamente",
      intercambio: data
    });
  } catch (error) {
    console.error("completarIntercambio error:", error);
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

export const devolverPrestamo = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params;

  try {
    const { data: intercambio, error: getError } = await supabase
      .from('intercambio')
      .select('*')
      .eq('id_intercambio', id)
      .single();
    if (getError) throw getError;
    if (!intercambio) return res.status(404).json({ error: "Intercambio no encontrado." });

    if (intercambio.tipo_transaccion !== 'prestamo') {
      return res.status(400).json({ error: "Solo se pueden devolver préstamos." });
    }

    if (intercambio.estado !== 'completada') {
      return res.status(400).json({ error: "El préstamo debe estar completado." });
    }

    // Solo el dueño original puede marcar como devuelto
    if (req.user.id !== intercambio.id_usuario_duenio) {
      return res.status(403).json({ error: "No autorizado." });
    }

    // Marcar libro como disponible nuevamente
    const { error: libroErr } = await supabase
      .from('libro')
      .update({ disponible: true })
      .eq('id_libro', intercambio.id_libro);

    if (libroErr) throw libroErr;

    // Opcional: cambiar estado a 'devuelta' (necesitarías agregarlo al ENUM)
    const { data, error } = await supabase
      .from('intercambio')
      .update({ estado: 'devuelta' })
      .eq('id_intercambio', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: "Préstamo devuelto exitosamente",
      intercambio: data
    });
  } catch (error) {
    console.error("devolverPrestamo error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const obtenerIntercambiosCompletados = async (req, res) => {
  const { createClient } = await import("@supabase/supabase-js")
  const supabase = req.supabase
  const { userId } = req.params

  console.log("[v0] Obteniendo intercambios completados para userId:", userId)

  try {
    const supabaseService = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

    const { data: intercambiosData, error: intercambiosError } = await supabase
      .from("intercambio")
      .select("*")
      .eq("estado", "completada")
      .or(`id_usuario_duenio.eq.${userId},id_usuario_solicitante.eq.${userId}`)
      .order("fecha_solicitud", { ascending: false })

    if (intercambiosError) {
      console.error("[v0] Error en query de intercambios:", intercambiosError)
      throw intercambiosError
    }

    console.log("[v0] Intercambios base recibidos:", intercambiosData.length)

    const intercambiosEnriquecidos = await Promise.all(
      intercambiosData.map(async (intercambio) => {
        const { data: libro, error: libroError } = await supabaseService
          .from("libro")
          .select("id_libro, titulo, autor, foto_url")
          .eq("id_libro", intercambio.id_libro)
          .single()

        if (libroError) {
          console.error("[v0] Error obteniendo libro:", libroError)
        }

        const { data: usuarioDuenio, error: duenioError } = await supabaseService
          .from("usuario")
          .select("id_usuario, nombre, apellido")
          .eq("id_usuario", intercambio.id_usuario_duenio)
          .single()

        if (duenioError) {
          console.error("[v0] Error obteniendo usuario dueño:", duenioError)
        }

        const { data: usuarioSolicitante, error: solicitanteError } = await supabaseService
          .from("usuario")
          .select("id_usuario, nombre, apellido")
          .eq("id_usuario", intercambio.id_usuario_solicitante)
          .single()

        if (solicitanteError) {
          console.error("[v0] Error obteniendo usuario solicitante:", solicitanteError)
        }

        const { data: calificaciones, error: calificacionesError } = await supabaseService
          .from("calificacion")
          .select("id_calificacion, id_usuario_calificador, puntaje, comentario")
          .eq("id_intercambio", intercambio.id_intercambio)

        if (calificacionesError) {
          console.error("[v0] Error obteniendo calificaciones:", calificacionesError)
        }

        const esDuenio = String(intercambio.id_usuario_duenio) === String(userId)
        const otraPersona = esDuenio ? usuarioSolicitante : usuarioDuenio

        const yaCalifique = calificaciones?.some((cal) => String(cal.id_usuario_calificador) === String(userId))

        return {
          ...intercambio,
          libro: libro || {
            id_libro: intercambio.id_libro,
            titulo: "Libro no disponible",
            autor: "Desconocido",
            foto_url: null,
          },
          usuario_duenio: usuarioDuenio,
          usuario_solicitante: usuarioSolicitante,
          calificaciones: calificaciones || [],
          otraPersona: otraPersona || {
            id_usuario: "desconocido",
            nombre: "Usuario",
            apellido: "Desconocido",
          },
          yaCalifique,
          puedeCalificar: !yaCalifique && !!otraPersona,
        }
      }),
    )

    console.log("[v0] Intercambios enriquecidos:", intercambiosEnriquecidos.length)

    res.json(intercambiosEnriquecidos)
  } catch (error) {
    console.error("Error al obtener intercambios completados:", error)
    res.status(500).json({ error: error.message })
  }
}

export const verificarPuedeCalificar = async (req, res) => {
  const supabase = req.supabase;
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const { data: intercambio, error: intercambioError } = await supabase
      .from('intercambio')
      .select('*')
      .eq('id_intercambio', id)
      .single();

    if (intercambioError) throw intercambioError;
    if (!intercambio) {
      return res.status(404).json({ error: 'Intercambio no encontrado' });
    }

    const esParticipante = 
      String(intercambio.id_usuario_duenio) === String(userId) ||
      String(intercambio.id_usuario_solicitante) === String(userId);

    if (!esParticipante) {
      return res.status(403).json({ 
        puede: false, 
        razon: 'No eres parte de este intercambio' 
      });
    }

    if (intercambio.estado !== 'completada') {
      return res.status(400).json({ 
        puede: false, 
        razon: 'El intercambio debe estar completado para calificar' 
      });
    }

    const { data: calificacionExistente, error: calError } = await supabase
      .from('calificacion')
      .select('id_calificacion')
      .eq('id_intercambio', id)
      .eq('id_usuario_calificador', userId)
      .maybeSingle();

    if (calError) throw calError;

    if (calificacionExistente) {
      return res.json({ 
        puede: false, 
        razon: 'Ya has calificado este intercambio' 
      });
    }

    const esDuenio = String(intercambio.id_usuario_duenio) === String(userId);
    const idUsuarioACalificar = esDuenio 
      ? intercambio.id_usuario_solicitante 
      : intercambio.id_usuario_duenio;

    res.json({ 
      puede: true,
      id_usuario_calificado: idUsuarioACalificar,
      tipo_transaccion: intercambio.tipo_transaccion
    });

  } catch (error) {
    console.error('Error al verificar permisos de calificación:', error);
    res.status(500).json({ error: error.message });
  }
};

export const obtenerIntercambioPorUsuarios = async (req, res) => {
  const supabase = req.supabase;
  const { usuario1, usuario2 } = req.query;

  try {
    const { data, error } = await supabase
      .from('intercambio')
      .select('*')
      .eq('estado', 'completada')
      .or(
        `and(id_usuario_duenio.eq.${usuario1},id_usuario_solicitante.eq.${usuario2}),` +
        `and(id_usuario_duenio.eq.${usuario2},id_usuario_solicitante.eq.${usuario1})`
      )
      .order('fecha_solicitud', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error al obtener intercambios entre usuarios:', error);
    res.status(500).json({ error: error.message });
  }
};

