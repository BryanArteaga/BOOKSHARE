import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import "./Chatindividual.css";
import { getChatById, sendChatMessage } from "../../api/chats";
import { marcarMensajesLeidos } from "../../api/messages";
import { supabase } from "../../SupabaseClient";

interface ChatMessage {
  id: string;
  senderId: string;
  text?: string | null;
  imageUrl?: string | null;
  created_at: string;
  id_chat?: string; // si viene desde realtime
}

const ChatRoomPage: React.FC = () => {
  const { id } = useParams();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [otherUserName, setOtherUserName] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const channel = supabase
      .channel("realtime_general")
      .on("broadcast", { event: "nuevo-mensaje" }, (payload) => {
        const mensaje = payload.payload as ChatMessage;
        if (mensaje.id_chat === id) {
          setMessages((msgs) => [...msgs, mensaje]);
        }
      })

      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [id]);

  useEffect(() => {
    const loadChat = async () => {
      if (!id) return;
      try {
        const chat = await getChatById(id);
        const nombre =
          chat.otro_usuario_nombre ??
          (chat.chat?.usuario_1 && chat.chat?.usuario_2
            ? String(chat.chat.usuario_1.id_usuario) === String(chat.mi_id)
              ? `${chat.chat.usuario_2.nombre} ${chat.chat.usuario_2.apellido}`
              : `${chat.chat.usuario_1.nombre} ${chat.chat.usuario_1.apellido}`
            : "Usuario");
        setMessages(chat.mensajes || []);
        setOtherUserName(nombre);
        setCurrentUserId(String(chat.mi_id || ""));
      } catch (err) {
        console.error("Error cargando chat:", err);
      }
    };
    loadChat();
  }, [id]);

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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) setImage(e.target.files[0]);
  };

  const handleSend = async () => {
    if (!id) return;
    if (!text.trim() && !image) return;

    try {
      if (image) {
        // multipart: imagen + texto (si existe)
        const formData = new FormData();
        if (text && text.trim()) formData.append("texto", text.trim());
        formData.append("imagen", image);
        const result = await sendChatMessage(id, formData);
        // backend debería devolver el mensaje mapeado; si no, recargamos
        if (result && result.id) {
          const mapped: ChatMessage = {
            id: result.id || result.id_mensaje,
            senderId: result.senderId || result.id_usuario,
            text: result.text || result.contenido,
            imageUrl: result.imageUrl || result.imagen_url,
            created_at: result.created_at || result.enviado_en,
          };

          setMessages((prev) => [...prev, mapped]);
        } else {
          const updated = await getChatById(id);
          setMessages(updated.mensajes || []);
        }
      } else {
        // solo texto -> enviar JSON (backend espera campo "contenido")
        const result = await sendChatMessage(id, { texto: text.trim() });
        if (result && result.id) {
          const mapped = {
            id: result.id || result.id_mensaje,
            senderId: result.senderId || result.id_usuario,
            text: result.text || result.contenido,
            imageUrl: result.imageUrl || result.imagen_url,
            created_at: result.created_at || result.enviado_en,
          };
          setMessages((prev) => [...prev, mapped]);
        } else {
          const updated = await getChatById(id);
          setMessages(updated.mensajes || []);
        }
      }

      setText("");
      setImage(null);
    } catch (err) {
      console.error("Error enviando mensaje:", err);
    }
  };

  // Enviar con Enter (Shift+Enter = nueva línea)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chatroom-container">
      <header className="chatroom-header">
        <h2>{otherUserName}</h2>
      </header>

      <div className="chatroom-messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={
              msg.senderId === currentUserId
                ? "msg msg-sent"
                : "msg msg-received"
            }
          >
            {msg.text && <p className="msg-text">{msg.text}</p>}
            {msg.imageUrl && (
              <img src={msg.imageUrl} alt="" className="msg-img" />
            )}
            <span className="msg-time">
              {new Date(msg.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        ))}
        <div ref={bottomRef}></div>
      </div>

      <div className="chatroom-inputarea">
        <label className="img-upload-btn">
          +
          <input type="file" accept="image/*" onChange={handleImageUpload} />
        </label>

        <input
          type="text"
          className="chatroom-input"
          placeholder="Escribe un mensaje..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button className="send-btn" onClick={handleSend}>
          ➤
        </button>
      </div>
    </div>
  );
};

export default ChatRoomPage;
