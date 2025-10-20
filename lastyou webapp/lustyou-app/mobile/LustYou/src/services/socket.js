import io from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
  }

  async connect() {
    if (this.socket && this.connected) return;

    const token = await AsyncStorage.getItem('token');
    
    this.socket = io('http://localhost:5001', {
      auth: {
        token
      }
    });

    this.socket.on('connect', () => {
      this.connected = true;
      console.log('Connected to socket server');
    });

    this.socket.on('disconnect', () => {
      this.connected = false;
      console.log('Disconnected from socket server');
    });
  }

  joinRoom(userId) {
    if (this.socket) {
      this.socket.emit('join', userId);
    }
  }

  sendMessage(matchId, message) {
    if (this.socket) {
      this.socket.emit('sendMessage', { matchId, ...message });
    }
  }

  onTyping(callback) {
    if (this.socket) {
      this.socket.on('typing', callback);
    }
  }

  onNewMessage(callback) {
    if (this.socket) {
      this.socket.on('newMessage', callback);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
    }
  }
}

export default new SocketService();