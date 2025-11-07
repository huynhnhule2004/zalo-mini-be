# API Testing Guide - Zalo Mini Backend

## Base URL
```
http://localhost:3000
```

## Table of Contents
- [Authentication APIs](#authentication-apis)
- [User APIs](#user-apis)
- [Friends APIs](#friends-apis)
- [Messages APIs](#messages-apis)
- [Media APIs](#media-apis)
- [Chat APIs](#chat-apis)
- [WebSocket Events](#websocket-events)

---

## Authentication APIs

### 1. Register
Create a new user account.

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "displayName": "John Doe",
  "avatarUrl": "https://example.com/avatar.jpg"
}
```

**Response:** `201 Created`
```json
{
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "displayName": "John Doe",
    "avatarUrl": "https://example.com/avatar.jpg",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "displayName": "John Doe"
  }'
```

---

### 2. Login
Authenticate existing user.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

---

### 3. Refresh Token
Get new access token using refresh token.

**Endpoint:** `POST /auth/refresh`

**Request Body:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "YOUR_REFRESH_TOKEN"
  }'
```

---

### 4. Get Profile
Get current user profile.

**Endpoint:** `GET /auth/profile`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`
```json
{
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "displayName": "John Doe",
    "avatarUrl": "https://example.com/avatar.jpg",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**cURL:**
```bash
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 5. Logout
Logout and invalidate refresh token.

**Endpoint:** `POST /auth/logout`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`
```json
{
  "message": "Logged out successfully"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## User APIs

### 1. Search Users
Find users by display name or email.

**Endpoint:** `GET /users/search?q=QUERY`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`
```json
{
  "users": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "displayName": "John Doe",
      "email": "john@example.com",
      "avatarUrl": "https://example.com/avatar.jpg"
    }
  ]
}
```

**cURL:**
```bash
curl -X GET "http://localhost:3000/users/search?q=john" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 2. Get All Users (Paginated)
List all users with pagination (current user is excluded).

**Endpoint:** `GET /users/all?page=1&limit=20`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`
```json
{
  "users": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "displayName": "Jane Smith",
      "email": "jane@example.com",
      "avatarUrl": "https://example.com/avatar2.jpg",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 42,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

**cURL:**
```bash
curl -X GET "http://localhost:3000/users/all?page=1&limit=20" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 3. Update Profile
Update the current user profile.

**Endpoint:** `PATCH /users/:id`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

**Request Body:**
```json
{
  "displayName": "New Name",
  "avatarUrl": "https://example.com/new-avatar.jpg"
}
```

**Response:** `200 OK`
```json
{
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "displayName": "New Name",
    "avatarUrl": "https://example.com/new-avatar.jpg",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-16T09:00:00.000Z"
  }
}
```

**cURL:**
```bash
curl -X PATCH http://localhost:3000/users/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"displayName":"New Name","avatarUrl":"https://example.com/new-avatar.jpg"}'
```

---

## Friends APIs

### 1. Send Friend Request

**Endpoint:** `POST /friends/request`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**
```json
{
  "toUserId": "507f1f77bcf86cd799439012"
}
```

**Response:** `201 Created`
```json
{
  "friendship": {
    "_id": "507f1f77bcf86cd799439013",
    "userId": "507f1f77bcf86cd799439011",
    "friendId": "507f1f77bcf86cd799439012",
    "status": "pending",
    "initiatedBy": "507f1f77bcf86cd799439011",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/friends/request \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "toUserId": "507f1f77bcf86cd799439012"
  }'
```

---

### 2. Accept Friend Request

**Endpoint:** `POST /friends/accept`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**
```json
{
  "requestId": "507f1f77bcf86cd799439013"
}
```

**Response:** `200 OK`
```json
{
  "friendship": {
    "_id": "507f1f77bcf86cd799439013",
    "userId": "507f1f77bcf86cd799439011",
    "friendId": "507f1f77bcf86cd799439012",
    "status": "accepted",
    "initiatedBy": "507f1f77bcf86cd799439011",
    "updatedAt": "2024-01-15T10:35:00.000Z"
  }
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/friends/accept \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "requestId": "507f1f77bcf86cd799439013"
  }'
```

---

### 3. Reject Friend Request

**Endpoint:** `POST /friends/reject`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**
```json
{
  "requestId": "507f1f77bcf86cd799439013"
}
```

**Response:** `200 OK`

**cURL:**
```bash
curl -X POST http://localhost:3000/friends/reject \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "requestId": "507f1f77bcf86cd799439013"
  }'
```

---

### 4. Block User

**Endpoint:** `POST /friends/block`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**
```json
{
  "userId": "507f1f77bcf86cd799439012"
}
```

**Response:** `200 OK`

**cURL:**
```bash
curl -X POST http://localhost:3000/friends/block \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "507f1f77bcf86cd799439012"
  }'
```

---

### 5. Unblock User

**Endpoint:** `POST /friends/unblock/:userId`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`
```json
{
  "message": "User unblocked successfully"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/friends/unblock/507f1f77bcf86cd799439012 \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 6. Get Friends List

**Endpoint:** `GET /friends/list`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`
```json
{
  "friends": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "userId": {
        "_id": "507f1f77bcf86cd799439011",
        "displayName": "John Doe",
        "avatarUrl": "https://example.com/avatar1.jpg",
        "email": "john@example.com"
      },
      "friendId": {
        "_id": "507f1f77bcf86cd799439012",
        "displayName": "Jane Smith",
        "avatarUrl": "https://example.com/avatar2.jpg",
        "email": "jane@example.com"
      },
      "status": "accepted",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

**cURL:**
```bash
curl -X GET http://localhost:3000/friends/list \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 7. Get Pending Requests

**Endpoint:** `GET /friends/requests/pending`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`
```json
{
  "requests": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "userId": {
        "_id": "507f1f77bcf86cd799439015",
        "displayName": "Alice Johnson",
        "avatarUrl": "https://example.com/avatar3.jpg",
        "email": "alice@example.com"
      },
      "friendId": "507f1f77bcf86cd799439011",
      "status": "pending",
      "createdAt": "2024-01-15T11:00:00.000Z"
    }
  ]
}
```

**cURL:**
```bash
curl -X GET http://localhost:3000/friends/requests/pending \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 8. Get Sent Requests

**Endpoint:** `GET /friends/requests/sent`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`

**cURL:**
```bash
curl -X GET http://localhost:3000/friends/requests/sent \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 9. Get Blocked Users

**Endpoint:** `GET /friends/blocked`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`

**cURL:**
```bash
curl -X GET http://localhost:3000/friends/blocked \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Messages APIs

### 1. Send Message

**Endpoint:** `POST /messages`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**
```json
{
  "chatId": "507f1f77bcf86cd799439020",
  "content": "Hello, how are you?",
  "type": "text",
  "attachments": []
}
```

**Response:** `201 Created`
```json
{
  "message": {
    "_id": "507f1f77bcf86cd799439021",
    "chatId": "507f1f77bcf86cd799439020",
    "senderId": {
      "_id": "507f1f77bcf86cd799439011",
      "displayName": "John Doe",
      "avatarUrl": "https://example.com/avatar.jpg",
      "email": "john@example.com"
    },
    "content": "Hello, how are you?",
    "type": "text",
    "attachments": [],
    "status": "sent",
    "readBy": ["507f1f77bcf86cd799439011"],
    "createdAt": "2024-01-15T12:00:00.000Z"
  }
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/messages \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "chatId": "507f1f77bcf86cd799439020",
    "content": "Hello, how are you?",
    "type": "text"
  }'
```

---

### 2. Send Message with Attachments

**Request Body:**
```json
{
  "chatId": "507f1f77bcf86cd799439020",
  "content": "Check out this image",
  "type": "image",
  "attachments": [
    {
      "url": "http://localhost:3000/media/image/1234567890-abc.jpg",
      "type": "image/jpeg",
      "filename": "photo.jpg",
      "size": 1024000
    }
  ]
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/messages \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "chatId": "507f1f77bcf86cd799439020",
    "content": "Check out this image",
    "type": "image",
    "attachments": [{
      "url": "http://localhost:3000/media/image/1234567890-abc.jpg",
      "type": "image/jpeg",
      "filename": "photo.jpg",
      "size": 1024000
    }]
  }'
```

---

### 3. Get Messages

**Endpoint:** `GET /messages/:chatId?page=1&limit=50`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Messages per page (default: 50)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "_id": "507f1f77bcf86cd799439021",
      "chatId": "507f1f77bcf86cd799439020",
      "senderId": {
        "_id": "507f1f77bcf86cd799439011",
        "displayName": "John Doe",
        "avatarUrl": "https://example.com/avatar.jpg",
        "email": "john@example.com"
      },
      "content": "Hello!",
      "type": "text",
      "status": "read",
      "createdAt": "2024-01-15T12:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 50,
    "totalPages": 3
  }
}
```

**cURL:**
```bash
curl -X GET "http://localhost:3000/messages/507f1f77bcf86cd799439020?page=1&limit=50" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 4. Mark Message as Read

**Endpoint:** `POST /messages/:messageId/read`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`
```json
{
  "message": {
    "_id": "507f1f77bcf86cd799439021",
    "status": "read",
    "readBy": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"]
  }
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/messages/507f1f77bcf86cd799439021/read \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Media APIs

### 1. Upload File

**Endpoint:** `POST /media/upload`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: multipart/form-data
```

**Form Data:**
- `file`: File to upload

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "url": "http://localhost:3000/media/image/1705318200000-abc123.jpg",
    "filename": "1705318200000-abc123.jpg",
    "originalName": "photo.jpg",
    "mimetype": "image/jpeg",
    "size": 1024000,
    "category": "image",
    "uploadedBy": "507f1f77bcf86cd799439011"
  }
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/media/upload \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "file=@/path/to/your/image.jpg"
```

---

### 2. Get Signed URL

**Endpoint:** `GET /media/signed-url?filename=image/1705318200000-abc123.jpg&expiresIn=3600`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Query Parameters:**
- `filename` (required): File path
- `expiresIn` (optional): Expiration time in seconds (default: 3600)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "url": "http://localhost:3000/media/image/1705318200000-abc123.jpg",
    "expiresAt": "2024-01-15T13:00:00.000Z"
  }
}
```

**cURL:**
```bash
curl -X GET "http://localhost:3000/media/signed-url?filename=image/1705318200000-abc123.jpg&expiresIn=3600" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 3. Serve File

**Endpoint:** `GET /media/:category/:filename`

**Example:** `GET /media/image/1705318200000-abc123.jpg`

**Response:** Binary file data

**cURL:**
```bash
curl -X GET http://localhost:3000/media/image/1705318200000-abc123.jpg \
  --output downloaded-image.jpg
```

---

## Chat APIs

### 1. Get User Chats
List chats for the authenticated user (ordered by updatedAt desc).

**Endpoint:** `GET /chats`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`
```json
{
  "chats": [
    {
      "_id": "507f1f77bcf86cd799439020",
      "name": "Jane Smith",
      "avatar": "https://example.com/avatar2.jpg",
      "participants": [
        { "_id": "507f1f77bcf86cd799439011", "displayName": "John Doe", "email": "john@example.com", "avatarUrl": "https://..." },
        { "_id": "507f1f77bcf86cd799439012", "displayName": "Jane Smith", "email": "jane@example.com", "avatarUrl": "https://..." }
      ],
      "lastMessage": {
        "_id": "507f1f77bcf86cd799439021",
        "content": "Hello!",
        "type": "text",
        "senderId": { "_id": "507f1f77bcf86cd799439012", "displayName": "Jane Smith" },
        "createdAt": "2024-01-15T12:00:00.000Z"
      },
      "unreadCount": 0,
      "updatedAt": "2024-01-15T12:00:00.000Z"
    }
  ]
}
```

**cURL:**
```bash
curl -X GET http://localhost:3000/chats \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 2. Create/Get Private Chat
Create or get a private chat with another user.

**Endpoint:** `POST /chats/create`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

**Request Body:**
```json
{
  "userId": "507f1f77bcf86cd799439012"
}
```

**Response:** `201 Created (or 200 OK)`
```json
{
  "chat": {
    "_id": "507f1f77bcf86cd799439020",
    "name": "Jane Smith",
    "avatar": "https://example.com/avatar2.jpg",
    "participants": [
      { "_id": "507f1f77bcf86cd799439011", "displayName": "John Doe", "email": "john@example.com", "avatarUrl": "https://..." },
      { "_id": "507f1f77bcf86cd799439012", "displayName": "Jane Smith", "email": "jane@example.com", "avatarUrl": "https://..." }
    ],
    "unreadCount": 0,
    "updatedAt": "2024-01-15T12:00:00.000Z"
  }
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/chats/create \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"userId":"507f1f77bcf86cd799439012"}'
```

### 3. Mark Chat as Read
Reset unread count for current user in a chat.

**Endpoint:** `POST /chats/:chatId/read`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:** `200 OK`
```json
{ "success": true }
```

**cURL:**
```bash
curl -X POST http://localhost:3000/chats/507f1f77bcf86cd799439020/read \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## WebSocket Events

### Connection

**URL:** `ws://localhost:3000`

**Authentication:**
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'YOUR_ACCESS_TOKEN'
  }
});

// Or via query string
const socket = io('http://localhost:3000?token=YOUR_ACCESS_TOKEN');
```

---

### Chat Events

#### 1. Join Chat Room

**Event:** `join_chat`

**Payload:**
```json
{
  "chatId": "507f1f77bcf86cd799439020"
}
```

**Example:**
```javascript
socket.emit('join_chat', {
  chatId: '507f1f77bcf86cd799439020'
});
```

---

#### 2. Leave Chat Room

**Event:** `leave_chat`

**Payload:**
```json
{
  "chatId": "507f1f77bcf86cd799439020"
}
```

**Example:**
```javascript
socket.emit('leave_chat', {
  chatId: '507f1f77bcf86cd799439020'
});
```

---

#### 3. Send Message

**Event:** `send_message`

**Payload:**
```json
{
  "chatId": "507f1f77bcf86cd799439020",
  "content": "Hello via WebSocket!",
  "type": "text",
  "attachments": []
}
```

**Example:**
```javascript
socket.emit('send_message', {
  chatId: '507f1f77bcf86cd799439020',
  content: 'Hello via WebSocket!',
  type: 'text'
});
```

**Server Response:** `new_message`
```json
{
  "_id": "507f1f77bcf86cd799439022",
  "chatId": "507f1f77bcf86cd799439020",
  "senderId": "507f1f77bcf86cd799439011",
  "content": "Hello via WebSocket!",
  "createdAt": "2024-01-15T12:30:00.000Z"
}
```

---

#### 4. Typing Indicator

**Event:** `typing`

**Payload:**
```json
{
  "chatId": "507f1f77bcf86cd799439020",
  "isTyping": true
}
```

**Example:**
```javascript
// User starts typing
socket.emit('typing', {
  chatId: '507f1f77bcf86cd799439020',
  isTyping: true
});

// User stops typing
socket.emit('typing', {
  chatId: '507f1f77bcf86cd799439020',
  isTyping: false
});
```

**Server Broadcast:** `user_typing`
```json
{
  "userId": "507f1f77bcf86cd799439011",
  "chatId": "507f1f77bcf86cd799439020",
  "isTyping": true
}
```

---

#### 5. Read Receipt

**Event:** `read_receipt`

**Payload:**
```json
{
  "chatId": "507f1f77bcf86cd799439020",
  "messageId": "507f1f77bcf86cd799439021"
}
```

**Example:**
```javascript
socket.emit('read_receipt', {
  chatId: '507f1f77bcf86cd799439020',
  messageId: '507f1f77bcf86cd799439021'
});
```

**Server Broadcast:** `message_read`
```json
{
  "messageId": "507f1f77bcf86cd799439021",
  "userId": "507f1f77bcf86cd799439012",
  "chatId": "507f1f77bcf86cd799439020"
}
```

---

### Friend Events (Server to Client)

#### 1. Friend Request Received

**Event:** `friend_request_received`

**Payload:**
```json
{
  "requestId": "507f1f77bcf86cd799439013",
  "from": {
    "sub": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "displayName": "John Doe"
  }
}
```

**Example:**
```javascript
socket.on('friend_request_received', (data) => {
  console.log('New friend request from:', data.from.displayName);
});
```

---

#### 2. Friend Request Accepted

**Event:** `friend_request_accepted`

**Payload:**
```json
{
  "friendId": "507f1f77bcf86cd799439012"
}
```

**Example:**
```javascript
socket.on('friend_request_accepted', (data) => {
  console.log('Friend request accepted:', data.friendId);
});
```

---

#### 3. User Blocked

**Event:** `user_blocked`

**Payload:**
```json
{
  "blockedBy": "507f1f77bcf86cd799439011"
}
```

**Example:**
```javascript
socket.on('user_blocked', (data) => {
  console.log('You were blocked by:', data.blockedBy);
});
```

---

## Testing with Postman

### Import Collection

1. Create a new collection in Postman
2. Add environment variables:
   - `BASE_URL`: `http://localhost:3000`
   - `ACCESS_TOKEN`: (will be set after login)
   - `REFRESH_TOKEN`: (will be set after login)

### Set Authorization Header

Add to collection or request level:
```
Authorization: Bearer {{ACCESS_TOKEN}}
```

### Example Test Flow

1. **Register** → Save `access_token` to `ACCESS_TOKEN` variable
2. **Login** → Update tokens
3. **Get Profile** → Verify authentication
4. **Upload File** → Save file URL
5. **Send Message** → Use saved file URL in attachments
6. **Get Messages** → Verify message delivery

---

## Testing with Socket.IO Client

### Node.js Example

```javascript
const io = require('socket.io-client');

const socket = io('http://localhost:3000', {
  auth: {
    token: 'YOUR_ACCESS_TOKEN'
  }
});

socket.on('connect', () => {
  console.log('Connected to server');
  
  // Join a chat room
  socket.emit('join_chat', { chatId: 'CHAT_ID' });
  
  // Send a message
  socket.emit('send_message', {
    chatId: 'CHAT_ID',
    content: 'Hello!',
    type: 'text'
  });
});

socket.on('new_message', (message) => {
  console.log('New message:', message);
});

socket.on('user_typing', (data) => {
  console.log('User typing:', data);
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});
```

---

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "error": "Not Found"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

---

## Environment Variables

Create `.env` file in root directory:

```env
PORT=3000
BASE_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost/zalo_mini
JWT_SECRET=your_jwt_secret_key
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

---

## Running Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

---

## Notes

- All timestamps are in ISO 8601 format (UTC)
- File uploads limited to 10MB by default
- Access tokens expire in 1 hour
- Refresh tokens expire in 7 days
- WebSocket connections require JWT authentication
- All protected endpoints require `Authorization: Bearer TOKEN` header

---

## Support

For issues or questions, please create an issue in the repository.
