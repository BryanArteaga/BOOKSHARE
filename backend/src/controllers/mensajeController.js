export const crearMensaje = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { id_chat, id_usuario, contenido } = req.body;

    const { data, error } = await supabase
      .from('mensaje')
      .insert([{ id_chat, id_usuario, contenido }])
      .select()
      .single();

    if (error) throw error;

    const mapped = {
      id: data.id_mensaje || data.id,
      id_chat: data.id_chat,
      senderId: data.id_usuario,
      text: data.contenido,
      imageUrl: undefined, // esquema actual no expone imagen
      created_at: data.enviado_en,
      leido: data.leido,
    };

    // Emisión realtime opcional (si tienes configurado)
    try {
      if (typeof req.app?.get === 'function') {
        const rt = req.app.get('supabaseRealtime');
        if (rt && rt.channel) {
          rt.channel("realtime_general").send({
            type: "broadcast",
            event: "nuevo-mensaje",
            payload: mapped,
          });
        }
      }
    } catch (e) {
      console.warn("No se pudo emitir realtime:", e.message || e);
    }

    res.status(201).json(mapped);
  } catch (error) {
    console.error('Error al crear mensaje:', error);
    res.status(500).json({ error: error.message });
  }
};

export const enviarMensaje = async (req, res) => {
  const supabase = req.supabase;
  const { chatId } = req.params;
  const contenido = req.body.contenido ?? req.body.texto;
  const userId = req.user.id;

  try {
    const { data, error } = await supabase
      .from("mensaje")
      .insert([
        {
          id_chat: chatId,
          id_usuario: userId,
          contenido,
        }
      ])
      .select()
      .single();

    if (error) throw error;

    const mapped = {
      id: data.id_mensaje || data.id,
      senderId: data.id_usuario,
      text: data.contenido,
      imageUrl: undefined,
      created_at: data.enviado_en,
      leido: data.leido,
    };

    res.json(mapped);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const marcarMensajesLeidos = async (req, res) => {
  const supabase = req.supabase;
  const { id_chat } = req.params;
  const id_usuario = req.user.id;

  try {
    const { error } = await supabase
      .from('mensaje')
      .update({ leido: true })
      .eq('id_chat', id_chat)
      .neq('id_usuario', id_usuario)
      .eq('leido', false);

    if (error) throw error;
    res.json({ message: "Mensajes marcados como leídos." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const obtenerNoLeidosPorUsuario = async (req, res) => {
  const supabase = req.supabase;
  const { id_usuario } = req.params;

  try {
    const { data, error } = await supabase
      .from('chat')
      .select(`
        id_chat,
        mensajes:mensaje!mensaje_id_chat_fkey(id_usuario, leido)
      `)
      .or(`id_usuario_1.eq.${id_usuario},id_usuario_2.eq.${id_usuario}`);

    if (error) throw error;

    const noLeidos = data.map(chat => {
      const count = chat.mensajes
        .filter(m => !m.leido && m.id_usuario !== id_usuario).length;
      return { chatId: chat.id_chat, count };
    });

    res.json(noLeidos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const obtenerMensajesPorChat = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { id_chat } = req.params;

    const { data, error } = await supabase
      .from('mensaje')
      .select('id_mensaje, id_usuario, contenido, enviado_en, leido')
      .eq('id_chat', id_chat)
      .order('enviado_en', { ascending: true });

    if (error) throw error;

    const mapped = (data || []).map(m => ({
      id: m.id_mensaje || m.id,
      senderId: m.id_usuario,
      text: m.contenido,
      imageUrl: undefined,
      created_at: m.enviado_en,
      leido: m.leido
    }));

    res.json(mapped);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const eliminarMensaje = async (req, res) => {
  const supabase = req.supabase;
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

// mensajeController.js - ACTUALIZAR

export const enviarPropuesta = async (req, res) => {
  const supabase = req.supabase;
  const { chatId } = req.params;
  const { tipo_propuesta, id_intercambio } = req.body; // 'intercambio' o 'prestamo'
  const userId = req.user.id;

  try {
    // Verificar que el usuario es el dueño del libro
    const { data: intercambio, error: intErr } = await supabase
      .from('intercambio')
      .select('*, libro:libro!intercambio_id_libro_fkey(id_usuario)')
      .eq('id_intercambio', id_intercambio)
      .single();

    if (intErr) throw intErr;
    if (!intercambio) throw new Error('Intercambio no encontrado');
    
    if (String(intercambio.libro.id_usuario) !== String(userId)) {
      return res.status(403).json({ error: 'Solo el dueño puede proponer' });
    }

    // Crear mensaje especial
    const { data, error } = await supabase
      .from("mensaje")
      .insert([{
        id_chat: chatId,
        id_usuario: userId,
        contenido: tipo_propuesta === 'intercambio' 
          ? '📦 Te propongo intercambiar este libro'
          : '📤 Te propongo prestarte este libro',
        tipo_mensaje: 'propuesta', // 👈 NUEVO campo
        metadata: JSON.stringify({ // 👈 NUEVO campo
          tipo_propuesta,
          id_intercambio,
          estado: 'pendiente'
        })
      }])
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const responderPropuesta = async (req, res) => {
  const supabase = req.supabase;
  const { id_mensaje } = req.params;
  const { respuesta } = req.body; // 'aceptada' o 'rechazada'
  const userId = req.user.id;

  try {
    // Obtener mensaje con propuesta
    const { data: mensaje, error: msgErr } = await supabase
      .from('mensaje')
      .select('*')
      .eq('id_mensaje', id_mensaje)
      .single();

    if (msgErr) throw msgErr;
    if (!mensaje) throw new Error('Mensaje no encontrado');

    const metadata = JSON.parse(mensaje.metadata || '{}');
    const { tipo_propuesta, id_intercambio } = metadata;

    // Verificar que quien responde es el solicitante
    const { data: intercambio, error: intErr } = await supabase
      .from('intercambio')
      .select('*')
      .eq('id_intercambio', id_intercambio)
      .single();

    if (intErr) throw intErr;
    if (String(intercambio.id_usuario_solicitante) !== String(userId)) {
      return res.status(403).json({ error: 'No autorizado' });
    }

    if (respuesta === 'aceptada') {
      // ACTUALIZAR LIBRO según tipo
      if (tipo_propuesta === 'intercambio') {
        // Cambiar dueño
        await supabase
          .from('libro')
          .update({ 
            id_usuario: intercambio.id_usuario_solicitante,
            disponible: false 
          })
          .eq('id_libro', intercambio.id_libro);
      } else {
        // Solo marcar no disponible (préstamo)
        await supabase
          .from('libro')
          .update({ disponible: false })
          .eq('id_libro', intercambio.id_libro);
      }

      // ACTUALIZAR INTERCAMBIO
      await supabase
        .from('intercambio')
        .update({ 
          estado: 'completada',
          tipo_transaccion: tipo_propuesta 
        })
        .eq('id_intercambio', id_intercambio);

    } else {
      // CANCELAR
      await supabase
        .from('intercambio')
        .update({ estado: 'cancelada' })
        .eq('id_intercambio', id_intercambio);

      await supabase
        .from('libro')
        .update({ disponible: true })
        .eq('id_libro', intercambio.id_libro);
    }

    // ACTUALIZAR METADATA DEL MENSAJE
    await supabase
      .from('mensaje')
      .update({ 
        metadata: JSON.stringify({
          ...metadata,
          estado: respuesta
        })
      })
      .eq('id_mensaje', id_mensaje);

    res.json({ message: 'Respuesta procesada exitosamente' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};