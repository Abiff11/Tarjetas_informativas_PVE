import { io } from 'socket.io-client';
import { getApiBaseUrl } from '../config/env';

function buildSocketUrl() {
  const apiBaseUrl = getApiBaseUrl();
  const { origin } = new URL(apiBaseUrl);

  return `${origin}/tarjetas`;
}

export const TARJETAS_REALTIME_EVENTS = Object.freeze({
  CREATED: 'tarjeta.created',
  UPDATED: 'tarjeta.updated',
});

export const TARJETAS_CONNECTION_STATUS = Object.freeze({
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  RECONNECTING: 'reconnecting',
});

// This wrapper centralizes the namespace URL and auth handshake so pages only
// deal with state updates and not transport details.
export function connectTarjetasRealtime({
  token,
  onConnectionChange,
  onCreated,
  onError,
  onUpdated,
}) {
  const socket = io(buildSocketUrl(), {
    auth: {
      token,
    },
    autoConnect: true,
    reconnection: true,
    transports: ['polling', 'websocket'],
  });

  socket.on('connect', () => {
    onConnectionChange?.(TARJETAS_CONNECTION_STATUS.CONNECTED);
  });

  socket.on('disconnect', () => {
    onConnectionChange?.(TARJETAS_CONNECTION_STATUS.DISCONNECTED);
  });

  socket.io.on('reconnect_attempt', () => {
    onConnectionChange?.(TARJETAS_CONNECTION_STATUS.RECONNECTING);
  });

  socket.io.on('reconnect_error', (error) => {
    onError?.(error);
    onConnectionChange?.(TARJETAS_CONNECTION_STATUS.RECONNECTING);
  });

  socket.io.on('error', (error) => {
    onError?.(error);
    onConnectionChange?.(TARJETAS_CONNECTION_STATUS.DISCONNECTED);
  });

  socket.on('connect_error', (error) => {
    onError?.(error);
    onConnectionChange?.(TARJETAS_CONNECTION_STATUS.DISCONNECTED);
  });

  socket.on(TARJETAS_REALTIME_EVENTS.CREATED, (payload) => {
    onCreated?.(payload);
  });

  socket.on(TARJETAS_REALTIME_EVENTS.UPDATED, (payload) => {
    onUpdated?.(payload);
  });

  return socket;
}
