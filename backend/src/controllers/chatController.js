import supabase from '../config/db.js';

export const crearChat = async (req, res) => {
  try {
    const { id_usuario_1, id_usuario_2 } = req.body;

    if (!id_usuario_1 || !id_usuario_2) {
      return res.status(400).json({ error: "Se requieren ambos usuarios." });
    }

    const { data: existente, error: checkError } = await supabase
      .from("chat")
      .select("*")
      .or(
        `and(id_usuario_1.eq.${id_usuario_1},id_usuario_2.eq.${id_usuario_2}),and(id_usuario_1.eq.${id_usuario_2},id_usuario_2.eq.${id_usuario_1})`
      )
      .single();

    if (checkError && checkError.code !== "PGRST116") throw checkError;

    if (existente) {
      return res.status(200).json({ message: "El chat ya existe.", chat: existente });
    }

    const { data, error } = await supabase
      .from("chat")
      .insert([{ id_usuario_1, id_usuario_2 }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const listarChatsUsuario = async (req, res) => {
  try {
    const { usuario, nombre } = req.query;

    if (!usuario) {
      return res.status(400).json({ error: 'Debe especificar el id del usuario autenticado.' });
    }

    // Traer todos los chats donde participe el usuario
    let { data, error } = await supabase
      .from('chat')
      .select(`
        id_chat,
        id_usuario_1,
        id_usuario_2,
        fecha_creacion,
        usuario_1:usuario!chat_id_usuario_1_fkey(nombre, apellido),
        usuario_2:usuario!chat_id_usuario_2_fkey(nombre, apellido)
      `)
      .or(`id_usuario_1.eq.${usuario},id_usuario_2.eq.${usuario}`);

    if (error) throw error;

    // Si se filtra por nombre del otro usuario
    if (nombre) {
      data = data.filter(chat => {
        const otro = chat.id_usuario_1 === usuario ? chat.usuario_2 : chat.usuario_1;
        const fullName = `${otro?.nombre ?? ''} ${otro?.apellido ?? ''}`.toLowerCase();
        return fullName.includes(nombre.toLowerCase());
      });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener detalles de un chat específico por ID
export const obtenerChatPorId = async (req, res) => {
  try {
    const { id_chat } = req.params;

    const { data, error } = await supabase
      .from("chat")
      .select("*")
      .eq("id_chat", id_chat)
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar un chat
export const borrarChat = async (req, res) => {
  try {
    const { id_chat } = req.params;

    const { error } = await supabase.from("chat").delete().eq("id_chat", id_chat);
    if (error) throw error;

    res.json({ message: "Chat eliminado correctamente." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
