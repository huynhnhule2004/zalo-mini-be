import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class FriendsGateway {
  @WebSocketServer()
  server: Server;

  notifyFriendRequest(userId: string, data: any) {
    this.server.to(`user:${userId}`).emit('friend_request_received', data);
  }

  notifyFriendAccepted(userId: string, data: any) {
    this.server.to(`user:${userId}`).emit('friend_request_accepted', data);
  }

  notifyBlocked(userId: string, data: any) {
    this.server.to(`user:${userId}`).emit('user_blocked', data);
  }
}
