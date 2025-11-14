import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Listadechats.css";
import { getMyChats } from "../../api/chats";

interface ChatPreview {
  id: string;
  otherUserName: string;
  lastMessage: string;
  updatedAt: string;
}

const ChatListPage: React.FC = () => {
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getMyChats();
        setChats(data);
      } catch (e) {
        console.error("Error cargando chats:", e);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return <p className="loading">Cargando chats...</p>;
  }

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
              key={chat.id}
              className="chatlist-item"
              onClick={() => navigate(`/chat/${chat.id}`)}
            >
              <div className="chatlist-text">
                <h3>{chat.otherUserName}</h3>
                <p>{chat.lastMessage || "Sin mensajes aún"}</p>
              </div>
              <span className="chatlist-time">
                {new Date(chat.updatedAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ChatListPage;
