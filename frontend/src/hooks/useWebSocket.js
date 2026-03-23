/* eslint-disable react-hooks/immutability */
// frontend/src/hooks/useWebSocket.js
import { useState, useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';

export const useWebSocket = (url, options = {}) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const [error, setError] = useState(null);
  const ws = useRef(null);
  const reconnectTimeout = useRef(null);
  const reconnectAttempts = useRef(0);

  const { onMessage, onConnect, onDisconnect, onError, reconnect = true, reconnectInterval = 3000, maxReconnectAttempts = 5 } = options;

  const connect = useCallback(() => {
    try {
      ws.current = new WebSocket(url);

      ws.current.onopen = () => {
        setIsConnected(true);
        setError(null);
        reconnectAttempts.current = 0;
        if (onConnect) onConnect();
        console.log('WebSocket connected');
      };

      ws.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setLastMessage(data);
        if (onMessage) onMessage(data);
        
        // Show notification for real-time events
        if (data.type === 'low_stock') {
          toast.warning(`Low stock alert: ${data.productName} has only ${data.stock} units left!`);
        }
      };

      ws.current.onerror = (event) => {
        setError(event);
        if (onError) onError(event);
        console.error('WebSocket error:', event);
      };

      ws.current.onclose = () => {
        setIsConnected(false);
        if (onDisconnect) onDisconnect();
        console.log('WebSocket disconnected');

        // Attempt to reconnect
        if (reconnect && reconnectAttempts.current < maxReconnectAttempts) {
          reconnectTimeout.current = setTimeout(() => {
            reconnectAttempts.current++;
            connect();
          }, reconnectInterval);
        }
      };
    } catch (err) {
      setError(err);
      console.error('WebSocket connection failed:', err);
    }
  }, [url, reconnect, reconnectInterval, maxReconnectAttempts, onConnect, onMessage, onDisconnect, onError]);

  const disconnect = useCallback(() => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.close();
    }
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
    }
  }, []);

  const sendMessage = useCallback((data) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(data));
    } else {
      console.warn('WebSocket is not connected');
    }
  }, []);

  useEffect(() => {
    connect();
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected,
    lastMessage,
    error,
    sendMessage,
    disconnect,
  };
};

export default useWebSocket;