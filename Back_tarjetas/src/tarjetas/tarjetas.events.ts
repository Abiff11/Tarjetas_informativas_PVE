// This event contract avoids string literals scattered across the module and
// gives later realtime consumers a stable source of event names.
export enum TarjetasRealtimeEvent {
  CREATED = 'tarjeta.created',
  UPDATED = 'tarjeta.updated',
}
