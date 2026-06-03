import { useEffect, useRef, useState } from "react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ChatBubble from "./components/ChatBubble";
import ChatInput from "./components/ChatInput";

function App() {

  const [message, setMessage] = useState("");

  const [chat, setChat] = useState([]);

  const [loading, setLoading] = useState(false);

  const [token, setToken] = useState(
  localStorage.getItem("token") || ""
);

  const [conversations, setConversations] =
    useState([]);

  const [conversationId, setConversationId] =
    useState(
      crypto.randomUUID()
    );

  const chatEndRef = useRef(null);

  // AUTO SCROLL
  useEffect(() => {

    chatEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });

  }, [chat]);

  // LOAD CONVERSATIONS
  const loadConversations = async () => {

    if (!token) return;

    try {

      const response = await fetch(
        "http://127.0.0.1:8000/conversations",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      setConversations(data);

    } catch (error) {

      console.log(error);

    }
  };

  // LOAD MESSAGES
  const loadMessages = async (id) => {

    try {

      const response = await fetch(
        `http://127.0.0.1:8000/messages/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      setConversationId(id);

      setChat(data);

    } catch (error) {

      console.log(error);

    }
  };

  // SEND MESSAGE
  const sendMessage = async () => {

    if (!message) return;

    const currentMessage = message;

    const userMessage = {
      role: "user",
      content: currentMessage
    };

    setChat((prev) => [
      ...prev,
      userMessage
    ]);

    setMessage("");

    setLoading(true);

    const assistantIndex = chat.length + 1;

    setChat((prev) => [
      ...prev,
      {
        role: "assistant",
        content: ""
      }
    ]);

    try {

      const response = await fetch(
        "http://127.0.0.1:8000/chat-stream",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            conversation_id: conversationId,
            message: currentMessage
          })
        }
      );

      const reader =
        response.body.getReader();

      const decoder =
        new TextDecoder();

      let fullText = "";

      while (true) {

        const { done, value } =
          await reader.read();

        if (done) break;

        const chunk =
          decoder.decode(value);

        fullText += chunk;

        setChat((prev) => {

          const updated = [...prev];

          updated[assistantIndex] = {
            role: "assistant",
            content: fullText
          };

          return updated;
        });
      }

      loadConversations();

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {

    if (token) {

      loadConversations();

    }

  }, [token]);

  return (

    <div
      className="
        flex
        h-screen
        bg-slate-900
      "
    >

      {/* SIDEBAR */}

      <Sidebar
        conversations={conversations}
        loadMessages={loadMessages}
        setConversationId={setConversationId}
        setChat={setChat}
        token={token}
        setToken={setToken}
      />

      {/* MAIN CHAT */}

      <div
        className="
          flex-1
          flex
          flex-col
          p-6
        "
      >

        <Header />

        {/* CHAT AREA */}

        <div
          className="
            flex-1
            overflow-y-auto
            pr-2
            mb-4
          "
        >

          {chat.map((msg, index) => (

            <ChatBubble
              key={index}
              role={msg.role}
              content={msg.content}
            />

          ))}

          <div ref={chatEndRef} />

        </div>

        {/* INPUT */}

        <ChatInput
          message={message}
          setMessage={setMessage}
          sendMessage={sendMessage}
          loading={loading}
        />

      </div>

    </div>
  );
}

export default App;