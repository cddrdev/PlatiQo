import React, { useState, useRef, useEffect } from "react";
import styles from "./Chatbot.module.css";
import { FiMessageCircle, FiX, FiSend, FiUser } from "react-icons/fi";
import { recomendarPlato } from "../../services/iaService";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "system",
      content:
        "¡Hola! Soy tu asistente virtual del restaurante. ¿No sabes qué pedir? Pregúntame y te recomiendo un plato. 🍽️",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [hasNotification, setHasNotification] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 300);
    }
  }, [open]);

  const toggleChat = () => {
    setOpen((prev) => !prev);
    if (hasNotification) setHasNotification(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: "user",
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    try {
      const respuestaIA = await recomendarPlato(userMessage.content);

      const botMessage = {
        id: Date.now() + 1,
        type: "bot",
        content:
          respuestaIA || "Lo siento, no tengo una respuesta en este momento.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);

      if (!open) {
        setHasNotification(true);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          type: "bot",
          content: "❌ Ocurrió un error al consultar la IA.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const formatTime = (date) =>
    date.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });

  const renderMessage = (message) => {
    if (message.type === "system") {
      return (
        <div key={message.id} className={styles.systemMessage}>
          {message.content}
        </div>
      );
    }
    const isUser = message.type === "user";
    return (
      <div
        key={message.id}
        className={`${styles.message} ${
          isUser ? styles.userMessage : styles.botMessage
        }`}
      >
        <div
          className={`${styles.messageAvatar} ${
            isUser ? styles.userAvatar : styles.botAvatar
          }`}
        >
          {isUser ? <FiUser size={16} /> : "🍔"}
        </div>
        <div className={styles.messageContent}>
          {message.content}
          <div className={styles.messageTime}>
            {formatTime(message.timestamp)}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={styles.chatbotContainer}>
      <button
        className={`${styles.toggleButton} ${open ? styles.open : ""}`}
        onClick={toggleChat}
        aria-label={open ? "Cerrar chat" : "Abrir chat"}
      >
        {hasNotification && !open && <div className={styles.notificationDot} />}
        {open ? <FiX size={24} /> : <FiMessageCircle size={24} />}
      </button>

      <div className={`${styles.chatPanel} ${open ? styles.visible : ""}`}>
        <div className={styles.header}>
          <h2>Asistente de Pedido</h2>
          <div className={styles.statusIndicator}>
            <div className={styles.statusDot}></div>
            <span>En línea</span>
          </div>
        </div>

        <div className={styles.messages}>
          {messages.map(renderMessage)}
          {isTyping && (
            <div className={styles.typingIndicator}>
              <div className={`${styles.messageAvatar} ${styles.botAvatar}`}>
                🍔
              </div>
              <div className={styles.typingDots}>
                <div className={styles.typingDot}></div>
                <div className={styles.typingDot}></div>
                <div className={styles.typingDot}></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className={styles.inputArea} onSubmit={handleSubmit}>
          <div className={styles.inputWrapper}>
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="¿Qué me recomiendas?"
              className={styles.input}
              rows={1}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              disabled={isTyping}
            />
          </div>
          <button
            type="submit"
            className={styles.sendButton}
            disabled={!inputValue.trim() || isTyping}
          >
            <FiSend size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
