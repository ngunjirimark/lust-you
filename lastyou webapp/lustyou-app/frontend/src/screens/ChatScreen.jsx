import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { messageAPI } from '../services/api';
import socketService from '../services/socket';
import { useAuth } from '../context/AuthContext';
import '../styles/ChatScreen.css';

const ChatScreen = () => {
  const { matchId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [matchUser, setMatchUser] = useState(null);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadMessages();
    socketService.joinChat(matchId);

    socketService.on('new_message', handleNewMessage);

    return () => {
      socketService.off('new_message', handleNewMessage);
      socketService.leaveChat(matchId);
    };
  }, [matchId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async () => {
    try {
      const response = await messageAPI.getMessages(matchId);
      setMessages(response.data.messages || []);
      setMatchUser(response.data.matchUser);
    } catch (error) {
      console.error('Failed to load messages:', error);
      alert('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const handleNewMessage = (message) => {
    if (message.match === matchId) {
      setMessages((prev) => [...prev, message]);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;

    const messageContent = newMessage.trim();
    setNewMessage('');

    try {
      await messageAPI.sendMessage(matchId, messageContent);
      socketService.sendMessage(matchId, messageContent);
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message');
      setNewMessage(messageContent);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (loading) {
    return (
      <div className="chat-container">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <button className="back-button" onClick={() => navigate('/matches')}>
          ← Back
        </button>
        <div className="chat-header-info">
          <img
            src={
              matchUser?.photos?.[0]?.url ||
              'https://via.placeholder.com/40/FF6B9D/FFFFFF?text=No+Photo'
            }
            alt={matchUser?.name}
            className="chat-header-avatar"
          />
          <h2 className="chat-header-name">{matchUser?.name}</h2>
        </div>
      </div>

      <div className="messages-container">
        {messages.map((message, index) => (
          <div
            key={message._id || index}
            className={`message ${
              message.sender === user._id ? 'message-sent' : 'message-received'
            }`}
          >
            <div className="message-bubble">
              <p className="message-content">{message.content}</p>
              <span className="message-time">
                {formatTime(message.createdAt)}
              </span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form className="message-input-container" onSubmit={handleSendMessage}>
        <input
          type="text"
          className="message-input"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button type="submit" className="send-button" disabled={!newMessage.trim()}>
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatScreen;