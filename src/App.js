import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const socket = io("https://chatappbackend-3il5.onrender.com");

function App() {
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");
  const [joined, setJoined] = useState(false);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const socketRef = useRef(false);

  // Join room
  const joinRoom = () => {
    if (!username || !roomId) return;

    socket.emit("join-room", roomId);
    setJoined(true);
  };

  // Send message
  const sendMessage = () => {
    if (!message) return;

    socket.emit("send-message", {
      roomId,
      message,
      username,
    });

    setMessage("");
  };

  // Receive messages
  useEffect(() => {
    if (socketRef.current) return;
    socketRef.current = true;

    socket.on("chat-history", (data) => {
      setMessages(data);
    });

    socket.on("receive-message", (data) => {
      setMessages((prev) => [...prev, data]);
    });
  }, []);

  return (
    <div style={{ padding: 20 }}>
      {!joined ? (
        <div>
          <h2>Join Chat</h2>

          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <br /><br />

          <input
            placeholder="Room ID"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />

          <br /><br />

          <button onClick={joinRoom}>Join Chat</button>
        </div>
      ) : (
        <div>
          <h2>Room: {roomId}</h2>

          {/* Chat Box */}
          <div
            style={{
              height: 300,
              border: "1px solid black",
              overflowY: "scroll",
              padding: 10,
            }}
          >
            {messages.map((msg, i) => (
              <p key={msg._id || i}>
                <b>{msg.sender}:</b> {msg.message}
              </p>
            ))}
          </div>

          {/* Input */}
          <input
            placeholder="Type message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <button onClick={sendMessage}>Send</button>
        </div>
      )}
    </div>
  );
}

export default App;