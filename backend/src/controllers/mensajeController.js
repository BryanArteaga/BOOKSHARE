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