// This gateway limits itself to socket auth, connection lifecycle, and event
// emission so card business rules remain inside TarjetasService.
import {
  ForbiddenException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { WsJwtAuthService } from '../auth/ws-jwt-auth.service';
import { AuthenticatedRequestUser } from '../auth/strategies/jwt.strategy';
import { UserRole } from '../users/enums/user-role.enum';
import { TarjetaRealtimePayloadDto } from './dto/tarjeta-realtime-payload.dto';
import { TarjetasRealtimeEvent } from './tarjetas.events';

const TARJETAS_GLOBAL_ROOM = 'tarjetas:global';

function buildTarjetasOfficialRoom(userId: string): string {
  return `tarjetas:oficial:${userId}`;
}

type TarjetasSocketData = {
  user?: AuthenticatedRequestUser;
};

type TarjetasSocket = Socket<
  Record<string, never>,
  Record<string, never>,
  Record<string, never>,
  TarjetasSocketData
>;

@WebSocketGateway({
  namespace: '/tarjetas',
})
export class TarjetasGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(TarjetasGateway.name);

  @WebSocketServer()
  private server: Server;

  constructor(private readonly wsJwtAuthService: WsJwtAuthService) {}

  afterInit(server: Server): void {
    // This middleware rejects invalid handshakes before the connection is accepted
    // so the namespace never keeps anonymous sockets attached.
    server.use(async (socket: TarjetasSocket, next) => {
      try {
        const authenticatedUser = await this.wsJwtAuthService.authenticate(
          socket.handshake.auth?.token,
        );

        this.ensureAllowedRole(authenticatedUser);
        socket.data.user = authenticatedUser;

        next();
      } catch (error) {
        next(this.buildConnectionError(error));
      }
    });
  }

  handleConnection(@ConnectedSocket() client: TarjetasSocket): void {
    const authenticatedUser = client.data.user;

    if (!authenticatedUser) {
      client.disconnect(true);
      return;
    }

    if (authenticatedUser.rol === UserRole.OFICIAL) {
      void client.join(buildTarjetasOfficialRoom(authenticatedUser.id));
    } else {
      void client.join(TARJETAS_GLOBAL_ROOM);
    }

    this.logger.log(
      `Cliente conectado al namespace /tarjetas: socketId=${client.id} userId=${authenticatedUser.id} rol=${authenticatedUser.rol}`,
    );
  }

  handleDisconnect(@ConnectedSocket() client: TarjetasSocket): void {
    const authenticatedUser = client.data.user;

    if (!authenticatedUser) {
      this.logger.warn(
        `Cliente desconectado sin contexto autenticado en /tarjetas: socketId=${client.id}`,
      );
      return;
    }

    this.logger.log(
      `Cliente desconectado del namespace /tarjetas: socketId=${client.id} userId=${authenticatedUser.id}`,
    );
  }

  emitTarjetaCreated(payload: TarjetaRealtimePayloadDto, ownerUserId: string): void {
    this.server.to(TARJETAS_GLOBAL_ROOM).emit(TarjetasRealtimeEvent.CREATED, payload);
    this.server
      .to(buildTarjetasOfficialRoom(ownerUserId))
      .emit(TarjetasRealtimeEvent.CREATED, payload);
  }

  emitTarjetaUpdated(payload: TarjetaRealtimePayloadDto, ownerUserId: string): void {
    this.server.to(TARJETAS_GLOBAL_ROOM).emit(TarjetasRealtimeEvent.UPDATED, payload);
    this.server
      .to(buildTarjetasOfficialRoom(ownerUserId))
      .emit(TarjetasRealtimeEvent.UPDATED, payload);
  }

  private ensureAllowedRole(user: AuthenticatedRequestUser): void {
    const allowedRoles = new Set<UserRole>([
      UserRole.OFICIAL,
      UserRole.SUP_PERITOS,
      UserRole.SUPERVISION,
    ]);

    if (allowedRoles.has(user.rol)) {
      return;
    }

    throw new ForbiddenException(
      'El usuario autenticado no puede conectarse al namespace de tarjetas.',
    );
  }

  private buildConnectionError(error: unknown): Error {
    if (
      error instanceof UnauthorizedException ||
      error instanceof ForbiddenException
    ) {
      const response = error.getResponse();
      const message =
        typeof response === 'string'
          ? response
          : Array.isArray((response as { message?: string | string[] }).message)
            ? (response as { message: string[] }).message.join(', ')
            : (response as { message?: string }).message ?? error.message;

      this.logger.warn(`Conexion rechazada en /tarjetas: ${message}`);

      return new Error(message);
    }

    this.logger.error('Error inesperado autenticando socket de tarjetas.', error);

    return new Error('No fue posible autenticar la conexion del socket.');
  }
}
