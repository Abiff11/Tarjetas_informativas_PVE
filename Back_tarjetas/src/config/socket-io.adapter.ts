// This adapter applies the shared CORS policy to Socket.IO so the gateway stays
// focused on auth and event emission instead of transport-level setup details.
import { INestApplicationContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { buildSocketCorsOptions } from './cors.config';

export class SocketIoAdapter extends IoAdapter {
  constructor(
    app: INestApplicationContext,
    private readonly configService: ConfigService,
  ) {
    super(app);
  }

  override createIOServer(port: number, options?: Record<string, unknown>) {
    const serverOptions = {
      ...(options ?? {}),
      cors: buildSocketCorsOptions(this.configService),
    };

    return super.createIOServer(port, serverOptions);
  }
}
