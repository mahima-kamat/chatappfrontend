import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const socket = io("https://chatappbackend-1-1v86.onrender.com"); // Replace with your backend URL

function App() {
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");
  const [joined, setJoined] = useState(false);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const socketRef = useRef(false);

  // Join Room
  const joinRoom = () => {
    if (!username || !roomId) return;

    socket.emit("join-room", roomId);
    setJoined(true);
  };

  // Send Message
  const sendMessage = () => {
    if (!message.trim()) return;

    socket.emit("send-message", {
      roomId,
      message,
      username,
    });

    setMessage("");
  };

  // Receive Messages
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
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      {!joined ? (
        <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
          <h1 className="text-3xl font-bold text-center text-blue-600 mb-8">
            Join Chat
          </h1>

          <input
            type="text"
            placeholder="Enter Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border rounded-lg p-3 mb-4 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="text"
            placeholder="Enter Room ID"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="w-full border rounded-lg p-3 mb-6 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={joinRoom}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Join Chat
          </button>
        </div>
      ) : (
        <div className="bg-white shadow-xl rounded-xl w-full max-w-3xl h-[80vh] flex flex-col">

          {/* Header */}
          <div className="bg-blue-600 text-white px-6 py-4 rounded-t-xl">
            <h2 className="text-xl font-semibold">Room: {roomId}</h2>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 bg-gray-100">
            {messages.length === 0 ? (
              <p className="text-center text-gray-500 mt-10">
                No messages yet...
              </p>
            ) : (
              messages.map((msg, i) => (
                <div
                  key={msg._id || i}
                  className={`mb-3 flex ${
                    msg.sender === username
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`px-4 py-2 rounded-xl max-w-xs ${
                      msg.sender === username
                        ? "bg-blue-500 text-white"
                        : "bg-white border"
                    }`}
                  >
                    <p className="font-semibold text-sm">{msg.sender}</p>
                    <p>{msg.message}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Input */}
          <div className="border-t p-4 flex gap-3">
            <input
              type="text"
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1 border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage();
                }
              }}
            />

            <button
              onClick={sendMessage}
              className="bg-blue-600 text-white px-6 rounded-lg hover:bg-blue-700"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;