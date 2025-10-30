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

    if (checkError && checkError.code !== "PGRST116") throw checkError; // ignorar "no rows"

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
    const { id_usuario } = req.params;

    const { data, error } = await supabase
      .from("chat")
      .select("*")
      .or(`id_usuario_1.eq.${id_usuario},id_usuario_2.eq.${id_usuario}`);

    if (error) throw error;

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
