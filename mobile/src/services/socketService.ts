import { io, Socket } from 'socket.io-client';
import { VitalPayload } from './api';

class SocketService {
  private socket: Socket | null = null;

  connect(url: string) {
    if (this.socket?.connected) return;

    this.socket = io(url, {
      transports: ['websocket'],
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('🔌 [Socket] Connected to backend:', this.socket?.id);
    });

    this.socket.on('disconnect', () => {
      console.log('🔌 [Socket] Disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.warn('🔌 [Socket] Connection error:', error.message);
    });
  }

  streamVitals(vitals: VitalPayload & { userId?: string }) {
    if (this.socket?.connected) {
      this.socket.emit('vitals_stream', vitals);
    }
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }
}

export const socketService = new SocketService();
