import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
dotenv.config();

const supabaseAuth = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

function getDisplayName(u) {
  if (!u) return null;
  const first = u.nombre ?? "";
  const last = u.apellido ?? "";
  const combined = `${first} ${last}`.trim();
  if (combined) return combined;
  return u.id_usuario ?? u.id ?? "Usuario";
}

async function ensureUsuarioProfiles(ids) {
  if (!ids || ids.length === 0) return {};

  // 1) Leer directamente con service-role (evita RLS)
  const { data: usuariosExistentes, error: usersError } = await supabaseAuth
    .from("usuario")
    .select("id_usuario, nombre, apellido")
    .in("id_usuario", ids);

  if (usersError) {
    console.error("ensureUsuarioProfiles: error leyendo usuarios con service-role:", usersError);
    throw usersError;
  }

  const usersMap = {};
  (usuariosExistentes || []).forEach(u => { usersMap[u.id_usuario] = u; });

  // 2) Detectar faltantes
  const missing = ids.filter(id => !usersMap[id]);

  if (missing.length === 0) {
    return usersMap;
  }

  // 3) Para cada faltante, obtener metadata desde Auth y preparar payloads para upsert
  const payloads = [];
  for (const id of missing) {
    try {
      const { data: authRes, error: authErr } = await supabaseAuth.auth.admin.getUserById(id);
      if (authErr) {
        console.warn("ensureUsuarioProfiles: no se pudo obtener user from auth:", id, authErr);
        continue;
      }
      const user = authRes?.user;
      if (!user) continue;

      const meta = user.user_metadata || {};
      const nombre = meta.nombre ?? meta.first_name ?? meta.name ?? null;
      const apellido = meta.apellido ?? meta.last_name ?? meta.surname ?? null;

      payloads.push({
        id_usuario: id,
        nombre,
        apellido,
        fecha_registro: new Date()
      });
    } catch (e) {
      console.error("ensureUsuarioProfiles: error consultando auth para id", id, e);
    }
  }

  // 4) Upsert usando service-role
  if (payloads.length > 0) {
    // Sólo necesitamos el posible error aquí; no conservaremos "data" en una variable no usada.
    const { error: upsertErr } = await supabaseAuth
      .from("usuario")
      .upsert(payloads, { onConflict: "id_usuario" })
      .select("id_usuario, nombre, apellido");
    if (upsertErr) {
      console.warn("ensureUsuarioProfiles: upsert error (service-role):", upsertErr);
      // continue anyway
    }
  }

  // 5) Leer de nuevo y devolver mapa
  const { data: usuariosFinales, error: finalErr } = await supabaseAuth
    .from("usuario")
    .select("id_usuario, nombre, apellido")
    .in("id_usuario", ids);

  if (finalErr) {
    console.error("ensureUsuarioProfiles: error leyendo usuarios finales:", finalErr);
    throw finalErr;
  }

  const finalMap = {};
  (usuariosFinales || []).forEach(u => { finalMap[u.id_usuario] = u; });
  return finalMap;
}

// ---------- CONTROLADORES ----------
export const crearChat = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { id_usuario_1, id_usuario_2, otherUserId } = req.body;
    const userId = req.user?.id;

    const u1 = id_usuario_1 ?? userId;
    const u2 = id_usuario_2 ?? otherUserId;

    if (!u1 || !u2) return res.status(400).json({ error: "Se requieren ambos usuarios." });

    const { data: existente, error: checkError } = await supabase
      .from("chat")
      .select("*")
      .or(
        `and(id_usuario_1.eq.${u1},id_usuario_2.eq.${u2}),and(id_usuario_1.eq.${u2},id_usuario_2.eq.${u1})`
      )
      .maybeSingle();
    if (checkError) throw checkError;
    if (existente) {
      res.set("Cache-Control", "no-store");
      return res.status(200).json({ message: "El chat ya existe.", chat: existente });
    }

    const { data, error } = await supabase
      .from("chat")
      .insert([{ id_usuario_1: u1, id_usuario_2: u2 }])
      .select()
      .single();
    if (error) throw error;

    res.set("Cache-Control", "no-store");
    res.status(201).json(data);
  } catch (error) {
    console.error("crearChat error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const listarChatsUsuario = async (req, res) => {
  const supabase = req.supabase;
  const usuario = req.user?.id;
  const nombreFiltro = req.query.nombre;

  if (!usuario) return res.status(400).json({ error: "Token inválido o id de usuario no encontrado." });

  try {
    console.log("listarChatsUsuario - req.user.id =", usuario);

    // 1) Traer chats donde participa el usuario
    const { data: chatsRaw, error: chatsError } = await supabase
      .from('chat')
      .select('id_chat, id_usuario_1, id_usuario_2, fecha_creacion')
      .or(`id_usuario_1.eq.${usuario},id_usuario_2.eq.${usuario}`);
    if (chatsError) throw chatsError;

    // 2) Obtener ids participantes y chatIds
    const allIdsSet = new Set();
    const chatIds = [];
    chatsRaw.forEach((c) => {
      if (c.id_usuario_1) allIdsSet.add(c.id_usuario_1);
      if (c.id_usuario_2) allIdsSet.add(c.id_usuario_2);
      if (c.id_chat) chatIds.push(c.id_chat);
    });
    const allIds = Array.from(allIdsSet);

    // 3) Asegurar perfiles (service-role)
    const usersMap = await ensureUsuarioProfiles(allIds);

    console.log("listarChatsUsuario - usersMap:", usersMap);

    // 4) Obtener último mensaje por chat (si hay chats)
    const lastMsgMap = {};
    if (chatIds.length > 0) {
      const { data: mensajes, error: msgErr } = await supabase
        .from('mensaje')
        .select('id_chat, contenido, enviado_en')
        .in('id_chat', chatIds)
        .order('enviado_en', { ascending: false });
      if (msgErr) throw msgErr;

      for (const m of (mensajes || [])) {
        if (!lastMsgMap[m.id_chat]) {
          lastMsgMap[m.id_chat] = {
            lastMessage: m.contenido,
            lastMessageTime: m.enviado_en,
          };
        }
      }
    }

    // 5) Mapear chats e incluir otherUserName + lastMessage
    let mapped = chatsRaw.map(c => {
      const u1 = usersMap[c.id_usuario_1] || { id_usuario: c.id_usuario_1 };
      const u2 = usersMap[c.id_usuario_2] || { id_usuario: c.id_usuario_2 };

      const otherId = String(c.id_usuario_1) === String(usuario) ? c.id_usuario_2 : c.id_usuario_1;
      const otherUserObj = usersMap[otherId] || null;
      const otherUserName = getDisplayName(otherUserObj) ?? 'Usuario';

      const last = lastMsgMap[c.id_chat] || null;

      return {
        id_chat: c.id_chat,
        id_usuario_1: c.id_usuario_1,
        id_usuario_2: c.id_usuario_2,
        fecha_creacion: c.fecha_creacion,
        usuario_1: u1,
        usuario_2: u2,
        otherUserName,
        lastMessage: last ? last.lastMessage : null,
        lastMessageTime: last ? last.lastMessageTime : c.fecha_creacion
      };
    });

    // 6) Filtrar por nombre si corresponde
    if (nombreFiltro) {
      const q = nombreFiltro.toLowerCase();
      mapped = mapped.filter(chat => {
        const n1 = getDisplayName(chat.usuario_1) || "";
        const n2 = getDisplayName(chat.usuario_2) || "";
        return n1.toLowerCase().includes(q) || n2.toLowerCase().includes(q);
      });
    }

    res.set('Cache-Control', 'no-store');
    res.json(mapped);
  } catch (error) {
    console.error("listarChatsUsuario error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const obtenerChatPorId = async (req, res) => {
  const supabase = req.supabase;
  if (!req.user || !req.user.id) return res.status(401).json({ error: "Token no proporcionado o inválido" });

  try {
    const id_chat = req.params.id;
    const userId = req.user.id;

    console.log("obtenerChatPorId - req.user.id =", userId, "id_chat =", id_chat);

    const { data: chat, error: chatError } = await supabase
      .from("chat")
      .select("id_chat, id_usuario_1, id_usuario_2, fecha_creacion")
      .eq("id_chat", id_chat)
      .maybeSingle();
    if (chatError) throw chatError;
    if (!chat) return res.status(404).json({ error: "Chat no encontrado." });

    const ids = [chat.id_usuario_1, chat.id_usuario_2].filter(Boolean);
    const usersMap = await ensureUsuarioProfiles(ids);

    console.log("obtenerChatPorId - usersMap:", usersMap);

    const otherUserId = String(chat.id_usuario_1) === String(userId) ? chat.id_usuario_2 : chat.id_usuario_1;
    const other = usersMap[otherUserId] || null;
    const otherUserName = getDisplayName(other) ?? "Usuario";

    const { data: mensajes, error: msgError } = await supabase
      .from("mensaje")
      .select("id_mensaje, id_usuario, contenido, enviado_en, leido, tipo_mensaje, metadata")
      .eq("id_chat", id_chat)
      .order("enviado_en", { ascending: true });
    if (msgError) throw msgError;

    const mappedMensajes = (mensajes || []).map((m) => ({
      id: m.id_mensaje || m.id,
      senderId: m.id_usuario,
      text: m.contenido,
      created_at: m.enviado_en,
      leido: m.leido,
      tipo_mensaje: m.tipo_mensaje || "texto",
      metadata: m.metadata,
    }));

    // ✅ CORREGIDO: Buscar intercambio entre estos dos usuarios
    const { data: intercambios, error: intError } = await supabase
      .from("intercambio")
      .select("id_intercambio, id_usuario_duenio, id_usuario_solicitante, id_libro, estado, tipo_transaccion")
      .or(`and(id_usuario_duenio.eq.${chat.id_usuario_1},id_usuario_solicitante.eq.${chat.id_usuario_2}),and(id_usuario_duenio.eq.${chat.id_usuario_2},id_usuario_solicitante.eq.${chat.id_usuario_1})`)
      .in('estado', ['aceptada', 'completada'])
      .order('fecha_solicitud', { ascending: false })
      .limit(1);

    if (intError) {
      console.error("Error buscando intercambio:", intError);
    }

    const intercambio = intercambios && intercambios.length > 0 ? intercambios[0] : null;

    // ✅ Determinar roles
    const esSolicitante = intercambio ? String(intercambio.id_usuario_solicitante) === String(userId) : false;
    const esDuenio = intercambio ? String(intercambio.id_usuario_duenio) === String(userId) : false;

    console.log("📊 DEBUG CHAT:", {
      userId,
      chat_usuarios: { u1: chat.id_usuario_1, u2: chat.id_usuario_2 },
      intercambio_encontrado: !!intercambio,
      intercambio_id: intercambio?.id_intercambio,
      estado: intercambio?.estado,
      esSolicitante,
      esDuenio
    });

    res.set("Cache-Control", "no-store");
    res.json({
      mensajes: mappedMensajes,
      mi_id: String(userId),
      otro_usuario_nombre: otherUserName,
      id_intercambio: intercambio?.id_intercambio || null,
      es_solicitante: esSolicitante, // ✅ NUEVO
      es_duenio: esDuenio,
      estado_intercambio: intercambio?.estado || null,
      chat: {
        ...chat,
        usuario_1: usersMap[chat.id_usuario_1] || null,
        usuario_2: usersMap[chat.id_usuario_2] || null,
      },
    });
  } catch (error) {
    console.error("obtenerChatPorId error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const obtenerChatEntreUsuarios = async (req, res) => {
  const supabase = req.supabase;
  const { u1, u2 } = req.query;
  try {
    const { data: chat, error } = await supabase
      .from("chat")
      .select("id_chat, id_usuario_1, id_usuario_2, fecha_creacion")
      .or(`and(id_usuario_1.eq.${u1},id_usuario_2.eq.${u2}),and(id_usuario_1.eq.${u2},id_usuario_2.eq.${u1})`)
      .maybeSingle();
    if (error) throw error;
    if (!chat) return res.status(404).json({ error: "Chat no encontrado." });

    const ids = [chat.id_usuario_1, chat.id_usuario_2].filter(Boolean);
    const usersMap = await ensureUsuarioProfiles(ids);

    const otherUserId = String(chat.id_usuario_1) === String(u1) ? chat.id_usuario_2 : chat.id_usuario_1;
    const otherUserName = getDisplayName(usersMap[otherUserId]) ?? "Usuario";

    res.set("Cache-Control", "no-store");
    return res.json({
      ...chat,
      usuario_1: usersMap[chat.id_usuario_1] || null,
      usuario_2: usersMap[chat.id_usuario_2] || null,
      otherUserName,
    });
  } catch (err) {
    console.error("obtenerChatEntreUsuarios error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const borrarChat = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { id } = req.params;
    const { error } = await supabase.from("chat").delete().eq("id_chat", id);
    if (error) throw error;
    res.json({ message: "Chat eliminado correctamente." });
  } catch (error) {
    console.error("borrarChat error:", error);
    res.status(500).json({ error: error.message });
  }
};