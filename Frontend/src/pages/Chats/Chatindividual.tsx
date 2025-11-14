import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import "./Chatindividual.css";
import { getChatById, sendChatMessage } from "../../api/chats";

interface Message {
  id: string;
  senderId: string;
  text?: string;
  imageUrl?: string;
  created_at: string;
}

const ChatRoomPage: React.FC = () => {
  const { id } = useParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [otherUserName, setOtherUserName] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadChat = async () => {
      if (!id) return;

      const chat = await getChatById(id);

      setMessages(chat.mensajes);
      setOtherUserName(chat.otro_usuario_nombre);
      setCurrentUserId(chat.mi_id);
    };

    loadChat();
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) setImage(e.target.files[0]);
  };

  const handleSend = async () => {
    if (!id) return;
    if (!text && !image) return;

    const formData = new FormData();
    formData.append("texto", text);
    if (image) formData.append("imagen", image);

    await sendChatMessage(id, formData);

    const updated = await getChatById(id);
    setMessages(updated.mensajes);

    setText("");
    setImage(null);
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
        />

        <button className="send-btn" onClick={handleSend}>
          ➤
        </button>
      </div>
    </div>
  );
};

export default ChatRoomPage;
