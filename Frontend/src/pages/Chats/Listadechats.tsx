import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Listadechats.css";
import { getMyChats } from "../../api/chats";
import { getNoLeidosPorUsuario } from "../../api/messages";
import { useAuth } from "../../hooks/useAuth";

interface ChatPreview {
  id_chat: string;
  otherUserName: string;
  lastMessage?: string | null;
  lastMessageTime?: string | null;
}

interface RawChat {
  id_chat: string;
  otherUserName?: string;
  other_user_name?: string;
  lastMessage?: string | null;
  ultimo_mensaje?: string | null;
  lastMessageTime?: string | null;
  fecha_creacion?: string | null;
}

interface NoLeidosItem {
  chatId: string;
  count: number;
}

const ChatListPage: React.FC = () => {
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [noLeidos, setNoLeidos] = useState<Record<string, number>>({});
  const { user } = useAuth();
  const userId = user?.id || user?.id_usuario;

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getMyChats();
        const mapped = (data || []).map((chat: RawChat) => ({
          id_chat: chat.id_chat,
          otherUserName:
            chat.otherUserName ?? chat.other_user_name ?? "Usuario",
          lastMessage: chat.lastMessage ?? chat.ultimo_mensaje ?? null,
          lastMessageTime: chat.lastMessageTime ?? chat.fecha_creacion ?? null,
        }));

        setChats(mapped);

        if (userId) {
          const noLeidosArray = await getNoLeidosPorUsuario(userId);
          const noLeidosMap: Record<string, number> = {};
          noLeidosArray.forEach(({ chatId, count }: NoLeidosItem) => {
            noLeidosMap[chatId] = count;
          });

          setNoLeidos(noLeidosMap);
        }
      } catch (e) {
        console.error("Error cargando chats o no-leídos:", e);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userId]);

  if (loading) return <p className="loading">Cargando chats...</p>;

  return (
    <div className="chatlist-container">
      <header className="chatlist-header">
        <h2>Mis Chats</h2>
      </header>
      <div className="chatlist-content">
        {chats.length === 0 ? (
          <p className="empty">No tienes chats aún.</p>
        ) : (
          chats.map((chat) => (
            <div
              key={chat.id_chat}
              className="chatlist-item"
              onClick={() => navigate(`/chat/${chat.id_chat}`)}
            >
              <div className="chatlist-text">
                <h3 className="chatlist-title">
                  {chat.otherUserName}
                  {(noLeidos[chat.id_chat] || 0) > 0 && (
                    <span className="unread-badge">
                      {noLeidos[chat.id_chat]}
                    </span>
                  )}
                </h3>
                <p className="chatlist-sub">
                  {chat.lastMessage ? chat.lastMessage : "Sin mensajes aún"}
                </p>
              </div>
              <span className="chatlist-time">
                {chat.lastMessageTime
                  ? new Date(chat.lastMessageTime).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ChatListPage;
