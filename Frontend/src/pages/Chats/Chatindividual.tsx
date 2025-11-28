import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import "./Chatindividual.css";
import {
  getChatById,
  sendChatMessage,
  enviarPropuesta,
  responderPropuesta,
} from "../../api/chats";
import { marcarMensajesLeidos } from "../../api/messages";
import { supabase } from "../../SupabaseClient";

interface ChatMessage {
  id: string;
  senderId: string;
  text?: string | null;
  created_at: string;
  tipo_mensaje?: "texto" | "propuesta";
  metadata?: {
    tipo_propuesta?: "intercambio" | "prestamo";
    id_intercambio?: string;
    estado?: "pendiente" | "aceptada" | "rechazada";
  };
}

interface ChatData {
  mensajes: any[];
  otro_usuario_nombre: string;
  mi_id: string;
  id_intercambio?: string;
  es_duenio?: boolean;
  estado_intercambio?: string;
  es_solicitante?: boolean;
  chat?: {
    usuario_1: { id_usuario: string; nombre: string; apellido: string };
    usuario_2: { id_usuario: string; nombre: string; apellido: string };
  };
}

const ChatRoomPage: React.FC = () => {
  const { id } = useParams();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [otherUserName, setOtherUserName] = useState("");

  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUserId = storedUser.id_usuario || storedUser.id || "";

  const [esSolicitante, setEsSolicitante] = useState(false); // ✅ CAMBIO
  const [intercambioCompletado, setIntercambioCompletado] = useState(false); // ✅ NUEVO
  const [esDuenio, setEsDuenio] = useState(false);

  const [text, setText] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [idIntercambio, setIdIntercambio] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const storedToken = localStorage.getItem("token");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const setSupabaseSession = async () => {
      if (storedToken) {
        const { data, error } = await supabase.auth.setSession({
          access_token: storedToken,
          refresh_token: storedToken,
        });

        if (error) {
          console.error("Error estableciendo sesión Supabase:", error);
        } else {
          console.log("Sesión Supabase establecida:", data);
        }
      }
    };

    setSupabaseSession();
  }, [storedToken]);

  useEffect(() => {
    if (!currentUserId) {
      console.warn("⚠️ No hay currentUserId");
    }
  }, [currentUserId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!id || !currentUserId) {
      return;
    }

    const channelName = `chat_messages_${id}_${Date.now()}`;

    const channel = supabase
      .channel(channelName, {
        config: {
          broadcast: { self: false },
        },
      })
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "mensaje",
          filter: `id_chat=eq.${id}`,
        },
        (payload) => {
          const m = payload.new;

          setMessages((prev) => {
            const existe = prev.some(
              (msg) => String(msg.id) === String(m.id_mensaje || m.id)
            );

            if (existe) {
              return prev;
            }

            const mapped: ChatMessage = {
              id: m.id_mensaje || m.id,
              senderId: m.id_usuario,
              text: m.contenido,
              created_at: m.enviado_en,
              tipo_mensaje: m.tipo_mensaje || "texto",
              metadata: m.metadata
                ? typeof m.metadata === "string"
                  ? JSON.parse(m.metadata)
                  : m.metadata
                : undefined,
            };
            return [...prev, mapped];
          });
        }
      )
      .subscribe((status, err) => {
        if (err) {
          console.error("Error en canal:", err);
        }

        if (status === "SUBSCRIBED") {
          console.log("✅ Suscrito a mensajes en tiempo real");
        } else if (status === "CHANNEL_ERROR") {
          console.error("Error en el canal - verificar permisos RLS");
        }
      });

    return () => {
      channel.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, [id, currentUserId]);

  useEffect(() => {
    const loadChat = async () => {
      if (!id) return;
      try {
        const chat: ChatData = await getChatById(id);

        console.log("📊 Datos del chat recibidos:", {
          id_intercambio: chat.id_intercambio,
          es_solicitante: chat.es_solicitante,
          es_duenio: chat.es_duenio,
          estado: chat.estado_intercambio,
        });

        const nombre =
          chat.otro_usuario_nombre ??
          (chat.chat?.usuario_1 && chat.chat?.usuario_2
            ? String(chat.chat.usuario_1.id_usuario) === String(currentUserId)
              ? `${chat.chat.usuario_2.nombre} ${chat.chat.usuario_2.apellido}`
              : `${chat.chat.usuario_1.nombre} ${chat.chat.usuario_1.apellido}`
            : "Usuario");

        setMessages(chat.mensajes || []);
        setOtherUserName(nombre);
        setIdIntercambio(chat.id_intercambio || null);

        // ✅ Establecer roles correctamente
        setEsSolicitante(chat.es_solicitante || false);
        setEsDuenio(chat.es_duenio || false);
        setIntercambioCompletado(chat.estado_intercambio === "completada");

        console.log("✅ Estados finales:", {
          esSolicitante: chat.es_solicitante,
          esDuenio: chat.es_duenio,
          idIntercambio: chat.id_intercambio,
        });
      } catch (err) {
        console.error("Error cargando chat:", err);
      }
    };
    loadChat();
  }, [id, currentUserId]);

  useEffect(() => {
    const marcarLeidos = async () => {
      if (!id) return;
      try {
        await marcarMensajesLeidos(id);
      } catch (e) {
        console.error(e);
      }
    };
    marcarLeidos();
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!id || !text.trim() || sending) return;

    const messageText = text.trim();
    setText("");
    setSending(true);

    try {
      await sendChatMessage(id, { texto: messageText });
    } catch (err) {
      console.error("Error enviando mensaje:", err);
      setText(messageText);
      alert("Error al enviar mensaje");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handlePropuesta = async (tipo: "intercambio" | "prestamo") => {
    console.log("🔄 Intentando enviar propuesta:", {
      tipo,
      idIntercambio,
      esSolicitante,
    });

    if (!id || !idIntercambio) {
      alert("No se encontró el intercambio asociado a este chat");
      console.error("❌ Falta id o idIntercambio:", { id, idIntercambio });
      return;
    }

    try {
      await enviarPropuesta(id, tipo, idIntercambio);
      setShowMenu(false);

      const chat: ChatData = await getChatById(id);
      setMessages(chat.mensajes || []);
    } catch (err: any) {
      console.error("Error enviando propuesta:", err);
      alert(err.message || "Error al enviar propuesta");
    }
  };

  const handleRespuesta = async (
    idMensaje: string,
    respuesta: "aceptada" | "rechazada"
  ) => {
    try {
      const result = await responderPropuesta(idMensaje, respuesta);

      if (id) {
        const chat: ChatData = await getChatById(id);
        setMessages(chat.mensajes || []);
        setIntercambioCompletado(true);
      }

      if (respuesta === "aceptada") {
        const tipo =
          result.tipo_propuesta === "intercambio" ? "intercambio" : "préstamo";
        alert(`¡Propuesta aceptada! El ${tipo} se ha completado.`);
      } else {
        alert("Propuesta rechazada. El libro vuelve a estar disponible.");
      }
    } catch (err: any) {
      console.error("Error respondiendo propuesta:", err);
      alert(err.message || "Error al responder");
    }
  };

  const renderMensaje = (msg: ChatMessage) => {
    const isMine = msg.senderId === currentUserId;

    if (msg.tipo_mensaje === "propuesta" && msg.metadata) {
      const { tipo_propuesta, estado } = msg.metadata;
      const icono = tipo_propuesta === "intercambio" ? "🔄" : "📤";
      const texto =
        tipo_propuesta === "intercambio"
          ? "Propuesta de intercambio"
          : "Propuesta de préstamo";
      return (
        <div
          key={msg.id}
          className={`msg-propuesta ${
            isMine ? "propuesta-sent" : "propuesta-received"
          }`}
        >
          <div className="propuesta-card">
            <div className="propuesta-header">
              <span className="propuesta-icon">{icono}</span>
              <span className="propuesta-titulo">{texto}</span>
            </div>
            <p className="propuesta-texto">{msg.text}</p>

            {/* ✅ Botones solo para el DUEÑO y solo si está pendiente */}
            {estado === "pendiente" && !isMine && esDuenio && (
              <div className="propuesta-acciones">
                <button
                  className="btn-aceptar-propuesta"
                  onClick={() => handleRespuesta(msg.id, "aceptada")}
                >
                  ✓ Aceptar
                </button>
                <button
                  className="btn-rechazar-propuesta"
                  onClick={() => handleRespuesta(msg.id, "rechazada")}
                >
                  ✗ Rechazar
                </button>
              </div>
            )}

            {estado === "aceptada" && (
              <div className="propuesta-estado estado-aceptada">
                ✓ Propuesta aceptada
              </div>
            )}

            {estado === "rechazada" && (
              <div className="propuesta-estado estado-rechazada">
                ✗ Propuesta rechazada
              </div>
            )}

            {estado === "pendiente" && isMine && (
              <div className="propuesta-estado estado-pendiente">
                ⏳ Esperando respuesta del dueño...
              </div>
            )}
          </div>
          <span className="msg-time">
            {new Date(msg.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      );
    }

    return (
      <div
        key={msg.id}
        className={isMine ? "msg msg-sent" : "msg msg-received"}
      >
        {msg.text && <p className="msg-text">{msg.text}</p>}
        <span className="msg-time">
          {new Date(msg.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    );
  };

  return (
    <div className="chatroom-container">
      <header className="chatroom-header">
        <h2>{otherUserName}</h2>
      </header>

      <div className="chatroom-messages">
        {messages.map(renderMensaje)}
        <div ref={bottomRef}></div>
      </div>

      <div className="chatroom-inputarea">
        {/* ✅ BOTÓN SOLO PARA EL SOLICITANTE y si no ha completado */}
        {esSolicitante && !intercambioCompletado && idIntercambio && (
          <div className="menu-container" ref={menuRef}>
            <button
              className="menu-toggle-btn"
              onClick={() => setShowMenu(!showMenu)}
            >
              +
            </button>

            {showMenu && (
              <div className="menu-dropdown">
                <button
                  className="menu-item"
                  onClick={() => handlePropuesta("intercambio")}
                >
                  🔄 Proponer intercambio
                </button>

                <button
                  className="menu-item"
                  onClick={() => handlePropuesta("prestamo")}
                >
                  📤 Proponer préstamo
                </button>
              </div>
            )}
          </div>
        )}

        <input
          type="text"
          className="chatroom-input"
          placeholder="Escribe un mensaje..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button className="send-btn" onClick={handleSend} disabled={sending}>
          ➤
        </button>
      </div>
    </div>
  );
};

export default ChatRoomPage;
