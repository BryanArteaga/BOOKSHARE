import React, { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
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
  mensajes: ChatMessage[];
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

  const [esSolicitante, setEsSolicitante] = useState(false);
  const [intercambioCompletado, setIntercambioCompletado] = useState(false);
  const [otherUserId, setOtherUserId] = useState<string | null>(null);   // <= NUEVO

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
        await supabase.auth.setSession({
          access_token: storedToken,
          refresh_token: storedToken,
        });
      }
    };

    setSupabaseSession();
  }, [storedToken]);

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
    if (!id || !currentUserId) return;

    const channelName = `chat_messages_${id}_${Date.now()}`;

    const channel = supabase
      .channel(channelName, {
        config: { broadcast: { self: false } },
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
            if (existe) return prev;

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
      .subscribe();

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

        const nombre =
          chat.otro_usuario_nombre ??
          (chat.chat?.usuario_1 && chat.chat?.usuario_2
            ? String(chat.chat.usuario_1.id_usuario) === String(currentUserId)
              ? `${chat.chat.usuario_2.nombre} ${chat.chat.usuario_2.apellido}`
              : `${chat.chat.usuario_1.nombre} ${chat.chat.usuario_1.apellido}`
            : "Usuario");

        const otherId =
          chat.chat?.usuario_1 && chat.chat?.usuario_2
            ? String(chat.chat.usuario_1.id_usuario) === String(currentUserId)
              ? chat.chat.usuario_2.id_usuario
              : chat.chat.usuario_1.id_usuario
            : null;

        setOtherUserId(otherId); 
        setOtherUserName(nombre);
        setMessages(chat.mensajes || []);
        setIdIntercambio(chat.id_intercambio || null);

        setEsSolicitante(chat.es_solicitante || false);
        setEsDuenio(chat.es_duenio || false);
        setIntercambioCompletado(chat.estado_intercambio === "completada");
      } catch (err) {
        console.error("Error cargando chat:", err);
      }
    };

    loadChat();
  }, [id, currentUserId]);

  useEffect(() => {
    if (!id) return;
    marcarMensajesLeidos(id).catch(console.error);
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
    if (!id || !idIntercambio) return alert("No se encontró el intercambio");

    await enviarPropuesta(id, tipo, idIntercambio);
    setShowMenu(false);

    const chat: ChatData = await getChatById(id);
    setMessages(chat.mensajes || []);
  };

  const handleRespuesta = async (
    idMensaje: string,
    respuesta: "aceptada" | "rechazada"
  ) => {
    await responderPropuesta(idMensaje, respuesta);

    if (id) {
      const chat: ChatData = await getChatById(id);
      setMessages(chat.mensajes || []);
      setIntercambioCompletado(true);
    }

    if (respuesta === "aceptada") {
      alert("Propuesta aceptada.");
    } else {
      alert("Propuesta rechazada.");
    }
  };

  const renderMensaje = (msg: ChatMessage) => {
    const isMine = msg.senderId === currentUserId;

    if (msg.tipo_mensaje === "propuesta" && msg.metadata) {
      const { tipo_propuesta, estado } = msg.metadata;

      return (
        <div
          key={msg.id}
          className={`msg-propuesta ${
            isMine ? "propuesta-sent" : "propuesta-received"
          }`}
        >
          <div className="propuesta-card">
            <div className="propuesta-header">
              <span className="propuesta-titulo">
                {tipo_propuesta === "intercambio"
                  ? "Propuesta de intercambio"
                  : "Propuesta de préstamo"}
              </span>
            </div>

            {estado === "pendiente" && !isMine && esDuenio && (
              <div className="propuesta-acciones">
                <button onClick={() => handleRespuesta(msg.id, "aceptada")}>
                  Aceptar
                </button>
                <button onClick={() => handleRespuesta(msg.id, "rechazada")}>
                  Rechazar
                </button>
              </div>
            )}

            {estado !== "pendiente" && (
              <div className="propuesta-estado">{estado}</div>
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
        {otherUserId ? (
          <Link
            to={`/perfil/${otherUserId}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <h2 style={{ cursor: "pointer" }}>{otherUserName}</h2>
          </Link>
        ) : (
          <h2>{otherUserName}</h2>
        )}
      </header>

      <div className="chatroom-messages">
        {messages.map(renderMensaje)}
        <div ref={bottomRef}></div>
      </div>

      <div className="chatroom-inputarea">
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
                <button onClick={() => handlePropuesta("intercambio")}>
                  Proponer intercambio
                </button>
                <button onClick={() => handlePropuesta("prestamo")}>
                  Proponer préstamo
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
