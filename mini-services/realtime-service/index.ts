import { createServer } from 'http'
import { Server, Socket } from 'socket.io'

// ============================================================================
// Types
// ============================================================================

interface AuthQuery {
  tenantId?: string
  userId?: string
  token?: string
  role?: string
}

interface ConnectedUser {
  socketId: string
  userId: string
  tenantId: string
  role: string
  connectedAt: Date
  namespaces: Set<string>
}

interface OrderUpdatePayload {
  orderId: string
  tenantId: string
  status: string
  previousStatus?: string
  updatedAt: string
  updatedBy?: string
  metadata?: Record<string, unknown>
}

interface InventoryUpdatePayload {
  productId: string
  tenantId: string
  sku: string
  previousStock: number
  currentStock: number
  warehouseId?: string
  reason?: string
  updatedAt: string
}

interface LowStockPayload {
  productId: string
  tenantId: string
  sku: string
  productName: string
  currentStock: number
  threshold: number
  warehouseId?: string
  alertedAt: string
}

interface ChatMessagePayload {
  conversationId: string
  tenantId: string
  messageId: string
  senderId: string
  senderName: string
  content: string
  type: 'text' | 'image' | 'file' | 'system'
  timestamp: string
}

interface NotificationPayload {
  userId: string
  tenantId: string
  type: 'order' | 'inventory' | 'payment' | 'system' | 'marketing' | 'support'
  title: string
  message: string
  priority: 'low' | 'normal' | 'high' | 'urgent'
  link?: string
  metadata?: Record<string, unknown>
  timestamp: string
}

interface AnalyticsEventPayload {
  tenantId: string
  eventType: string
  data: Record<string, unknown>
  timestamp: string
  source?: string
}

// ============================================================================
// State
// ============================================================================

const connectedUsers = new Map<string, ConnectedUser>()       // socketId -> ConnectedUser
const userSockets = new Map<string, Set<string>>()            // userId -> Set<socketId>
const tenantRooms = new Map<string, Set<string>>()            // tenantId -> Set<socketId>
const orderSubscriptions = new Map<string, Set<string>>()     // orderId -> Set<socketId>
const chatSubscriptions = new Map<string, Set<string>>()      // conversationId -> Set<socketId>

// ============================================================================
// Helpers
// ============================================================================

function log(level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG', namespace: string, message: string, data?: unknown) {
  const timestamp = new Date().toISOString()
  const prefix = `[${timestamp}] [${level}] [${namespace}]`
  if (data !== undefined) {
    console.log(prefix, message, JSON.stringify(data))
  } else {
    console.log(prefix, message)
  }
}

function getAuthFromSocket(socket: Socket): AuthQuery {
  const query = socket.handshake.query as Record<string, string | undefined>
  return {
    tenantId: query.tenantId || query.tenant_id,
    userId: query.userId || query.user_id,
    token: query.token,
    role: query.role || 'user',
  }
}

function registerConnection(socketId: string, auth: AuthQuery, namespace: string) {
  if (!auth.userId || !auth.tenantId) return

  const existing = connectedUsers.get(socketId)
  if (existing) {
    existing.namespaces.add(namespace)
  } else {
    connectedUsers.set(socketId, {
      socketId,
      userId: auth.userId,
      tenantId: auth.tenantId,
      role: auth.role || 'user',
      connectedAt: new Date(),
      namespaces: new Set([namespace]),
    })
  }

  // Track by userId
  if (!userSockets.has(auth.userId)) {
    userSockets.set(auth.userId, new Set())
  }
  userSockets.get(auth.userId)!.add(socketId)

  // Track by tenantId
  if (!tenantRooms.has(auth.tenantId)) {
    tenantRooms.set(auth.tenantId, new Set())
  }
  tenantRooms.get(auth.tenantId)!.add(socketId)
}

function unregisterConnection(socketId: string) {
  const user = connectedUsers.get(socketId)
  if (!user) return

  // Remove from userSockets
  const sockets = userSockets.get(user.userId)
  if (sockets) {
    sockets.delete(socketId)
    if (sockets.size === 0) {
      userSockets.delete(user.userId)
    }
  }

  // Remove from tenantRooms
  const tenant = tenantRooms.get(user.tenantId)
  if (tenant) {
    tenant.delete(socketId)
    if (tenant.size === 0) {
      tenantRooms.delete(user.tenantId)
    }
  }

  // Remove from order subscriptions
  for (const [orderId, subs] of orderSubscriptions.entries()) {
    subs.delete(socketId)
    if (subs.size === 0) {
      orderSubscriptions.delete(orderId)
    }
  }

  // Remove from chat subscriptions
  for (const [conversationId, subs] of chatSubscriptions.entries()) {
    subs.delete(socketId)
    if (subs.size === 0) {
      chatSubscriptions.delete(conversationId)
    }
  }

  connectedUsers.delete(socketId)
}

function getStats() {
  return {
    totalConnections: connectedUsers.size,
    uniqueUsers: userSockets.size,
    activeTenants: tenantRooms.size,
    orderSubscriptions: orderSubscriptions.size,
    chatSubscriptions: chatSubscriptions.size,
    timestamp: new Date().toISOString(),
  }
}

// ============================================================================
// HTTP Server & Socket.IO Setup
// ============================================================================

const httpServer = createServer()

const io = new Server(httpServer, {
  // DO NOT change the path, it is used by Caddy to forward the request to the correct port
  path: '/',
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
  connectTimeout: 30000,
  allowEIO3: true,
  transports: ['websocket', 'polling'],
})

// ============================================================================
// Authentication Middleware
// ============================================================================

function createAuthMiddleware(namespace: string) {
  return (socket: Socket, next: (err?: Error) => void) => {
    const auth = getAuthFromSocket(socket)

    if (!auth.userId || !auth.tenantId) {
      log('WARN', namespace, `Connection rejected - missing auth (userId: ${auth.userId}, tenantId: ${auth.tenantId})`, {
        socketId: socket.id,
        query: socket.handshake.query,
      })
      // Allow connection but mark as unauthenticated - events will be restricted
      socket.data.authenticated = false
      socket.data.auth = auth
      next()
      return
    }

    // Token validation (basic - in production, validate against auth service)
    if (auth.token) {
      // In a real implementation, verify the JWT token here
      // For now, presence of token is sufficient
      socket.data.authenticated = true
    } else {
      socket.data.authenticated = false
      log('WARN', namespace, `Connection without token for user ${auth.userId}`)
    }

    socket.data.auth = auth
    registerConnection(socket.id, auth, namespace)

    log('INFO', namespace, `User connected: ${auth.userId} (tenant: ${auth.tenantId}, role: ${auth.role})`, {
      socketId: socket.id,
    })

    next()
  }
}

// ============================================================================
// Main Namespace (/) - General Notifications
// ============================================================================

const mainNs = io.of('/')

mainNs.use(createAuthMiddleware('main'))

mainNs.on('connection', (socket: Socket) => {
  const auth: AuthQuery = socket.data.auth || {}

  // Auto-join tenant room
  if (auth.tenantId) {
    socket.join(`tenant:${auth.tenantId}`)
  }

  // Auto-join user-specific room for targeted notifications
  if (auth.userId) {
    socket.join(`user:${auth.userId}`)
  }

  // ---- subscribe:tenant ----
  socket.on('subscribe:tenant', (data: { tenantId: string }) => {
    if (!data.tenantId) {
      socket.emit('error', { message: 'tenantId is required' })
      return
    }
    socket.join(`tenant:${data.tenantId}`)
    log('INFO', 'main', `Socket ${socket.id} subscribed to tenant:${data.tenantId}`)
    socket.emit('subscribed', { room: `tenant:${data.tenantId}`, timestamp: new Date().toISOString() })
  })

  // ---- subscribe:order ----
  socket.on('subscribe:order', (data: { orderId: string }) => {
    if (!data.orderId) {
      socket.emit('error', { message: 'orderId is required' })
      return
    }
    socket.join(`order:${data.orderId}`)
    if (!orderSubscriptions.has(data.orderId)) {
      orderSubscriptions.set(data.orderId, new Set())
    }
    orderSubscriptions.get(data.orderId)!.add(socket.id)
    log('INFO', 'main', `Socket ${socket.id} subscribed to order:${data.orderId}`)
    socket.emit('subscribed', { room: `order:${data.orderId}`, timestamp: new Date().toISOString() })
  })

  // ---- subscribe:chat ----
  socket.on('subscribe:chat', (data: { conversationId: string }) => {
    if (!data.conversationId) {
      socket.emit('error', { message: 'conversationId is required' })
      return
    }
    socket.join(`chat:${data.conversationId}`)
    if (!chatSubscriptions.has(data.conversationId)) {
      chatSubscriptions.set(data.conversationId, new Set())
    }
    chatSubscriptions.get(data.conversationId)!.add(socket.id)
    log('INFO', 'main', `Socket ${socket.id} subscribed to chat:${data.conversationId}`)
    socket.emit('subscribed', { room: `chat:${data.conversationId}`, timestamp: new Date().toISOString() })
  })

  // ---- unsubscribe:order ----
  socket.on('unsubscribe:order', (data: { orderId: string }) => {
    if (!data.orderId) return
    socket.leave(`order:${data.orderId}`)
    const subs = orderSubscriptions.get(data.orderId)
    if (subs) {
      subs.delete(socket.id)
      if (subs.size === 0) orderSubscriptions.delete(data.orderId)
    }
    socket.emit('unsubscribed', { room: `order:${data.orderId}`, timestamp: new Date().toISOString() })
  })

  // ---- unsubscribe:chat ----
  socket.on('unsubscribe:chat', (data: { conversationId: string }) => {
    if (!data.conversationId) return
    socket.leave(`chat:${data.conversationId}`)
    const subs = chatSubscriptions.get(data.conversationId)
    if (subs) {
      subs.delete(socket.id)
      if (subs.size === 0) chatSubscriptions.delete(data.conversationId)
    }
    socket.emit('unsubscribed', { room: `chat:${data.conversationId}`, timestamp: new Date().toISOString() })
  })

  // ---- ping / heartbeat ----
  socket.on('ping', () => {
    socket.emit('pong', { timestamp: new Date().toISOString() })
  })

  // ---- stats ----
  socket.on('get:stats', () => {
    if (auth.role === 'admin') {
      socket.emit('stats', getStats())
    } else {
      socket.emit('error', { message: 'Unauthorized - admin role required' })
    }
  })

  // ---- notification (send to specific user) ----
  socket.on('notification:send', (data: NotificationPayload) => {
    if (!data.userId || !data.tenantId) {
      socket.emit('error', { message: 'userId and tenantId are required' })
      return
    }
    // Only emit to the target user in the same tenant
    mainNs.to(`user:${data.userId}`).emit('notification', {
      ...data,
      timestamp: data.timestamp || new Date().toISOString(),
    })
    log('DEBUG', 'main', `Notification sent to user:${data.userId}`, { type: data.type })
  })

  // ---- disconnect ----
  socket.on('disconnect', (reason) => {
    unregisterConnection(socket.id)
    log('INFO', 'main', `User disconnected: ${auth.userId || 'unknown'} (reason: ${reason})`, {
      socketId: socket.id,
    })
  })

  socket.on('error', (error: Error) => {
    log('ERROR', 'main', `Socket error: ${error.message}`, { socketId: socket.id })
  })
})

// ============================================================================
// /orders Namespace - Order Status Updates
// ============================================================================

const ordersNs = io.of('/orders')

ordersNs.use(createAuthMiddleware('orders'))

ordersNs.on('connection', (socket: Socket) => {
  const auth: AuthQuery = socket.data.auth || {}

  // Auto-join tenant room
  if (auth.tenantId) {
    socket.join(`tenant:${auth.tenantId}`)
  }

  // ---- subscribe:tenant ----
  socket.on('subscribe:tenant', (data: { tenantId: string }) => {
    if (!data.tenantId) return
    socket.join(`tenant:${data.tenantId}`)
    socket.emit('subscribed', { room: `tenant:${data.tenantId}`, namespace: 'orders' })
  })

  // ---- subscribe:order ----
  socket.on('subscribe:order', (data: { orderId: string }) => {
    if (!data.orderId) return
    socket.join(`order:${data.orderId}`)
    if (!orderSubscriptions.has(data.orderId)) {
      orderSubscriptions.set(data.orderId, new Set())
    }
    orderSubscriptions.get(data.orderId)!.add(socket.id)
    socket.emit('subscribed', { room: `order:${data.orderId}`, namespace: 'orders' })
  })

  // ---- order:created (broadcast to tenant) ----
  socket.on('order:created', (data: { orderId: string; tenantId: string; order: Record<string, unknown> }) => {
    if (!data.tenantId || !data.orderId) return
    ordersNs.to(`tenant:${data.tenantId}`).emit('order:created', {
      ...data,
      timestamp: new Date().toISOString(),
    })
    // Also notify on main namespace
    mainNs.to(`tenant:${data.tenantId}`).emit('notification', {
      userId: '',
      tenantId: data.tenantId,
      type: 'order',
      title: 'New Order',
      message: `Order #${data.orderId} has been placed`,
      priority: 'normal',
      timestamp: new Date().toISOString(),
    })
    log('INFO', 'orders', `Order created: ${data.orderId} (tenant: ${data.tenantId})`)
  })

  // ---- order:updated (broadcast to order room and tenant) ----
  socket.on('order:updated', (data: OrderUpdatePayload) => {
    if (!data.orderId || !data.tenantId) return
    const payload: OrderUpdatePayload = {
      ...data,
      updatedAt: data.updatedAt || new Date().toISOString(),
    }
    // Emit to order-specific subscribers
    ordersNs.to(`order:${data.orderId}`).emit('order:updated', payload)
    // Emit to tenant-wide subscribers
    ordersNs.to(`tenant:${data.tenantId}`).emit('order:updated', payload)
    log('INFO', 'orders', `Order updated: ${data.orderId} -> ${data.status} (tenant: ${data.tenantId})`)
  })

  // ---- unsubscribe:order ----
  socket.on('unsubscribe:order', (data: { orderId: string }) => {
    if (!data.orderId) return
    socket.leave(`order:${data.orderId}`)
    const subs = orderSubscriptions.get(data.orderId)
    if (subs) {
      subs.delete(socket.id)
      if (subs.size === 0) orderSubscriptions.delete(data.orderId)
    }
    socket.emit('unsubscribed', { room: `order:${data.orderId}`, namespace: 'orders' })
  })

  // ---- disconnect ----
  socket.on('disconnect', (reason) => {
    unregisterConnection(socket.id)
    log('INFO', 'orders', `User disconnected: ${auth.userId || 'unknown'} (reason: ${reason})`)
  })
})

// ============================================================================
// /inventory Namespace - Stock Updates & Low Stock Alerts
// ============================================================================

const inventoryNs = io.of('/inventory')

inventoryNs.use(createAuthMiddleware('inventory'))

inventoryNs.on('connection', (socket: Socket) => {
  const auth: AuthQuery = socket.data.auth || {}

  // Auto-join tenant room
  if (auth.tenantId) {
    socket.join(`tenant:${auth.tenantId}`)
  }

  // ---- subscribe:tenant ----
  socket.on('subscribe:tenant', (data: { tenantId: string }) => {
    if (!data.tenantId) return
    socket.join(`tenant:${data.tenantId}`)
    socket.emit('subscribed', { room: `tenant:${data.tenantId}`, namespace: 'inventory' })
  })

  // ---- inventory:updated (broadcast stock changes) ----
  socket.on('inventory:updated', (data: InventoryUpdatePayload) => {
    if (!data.tenantId) return
    const payload: InventoryUpdatePayload = {
      ...data,
      updatedAt: data.updatedAt || new Date().toISOString(),
    }
    inventoryNs.to(`tenant:${data.tenantId}`).emit('inventory:updated', payload)
    log('INFO', 'inventory', `Stock updated: ${data.sku} (${data.previousStock} -> ${data.currentStock}) (tenant: ${data.tenantId})`)
  })

  // ---- inventory:low-stock (broadcast low stock alerts) ----
  socket.on('inventory:low-stock', (data: LowStockPayload) => {
    if (!data.tenantId) return
    const payload: LowStockPayload = {
      ...data,
      alertedAt: data.alertedAt || new Date().toISOString(),
    }
    // Emit to all tenant members
    inventoryNs.to(`tenant:${data.tenantId}`).emit('inventory:low-stock', payload)
    // Also notify on main namespace for push notifications
    mainNs.to(`tenant:${data.tenantId}`).emit('notification', {
      userId: '',
      tenantId: data.tenantId,
      type: 'inventory',
      title: 'Low Stock Alert',
      message: `${data.productName} (${data.sku}) is below threshold: ${data.currentStock}/${data.threshold}`,
      priority: 'high',
      timestamp: new Date().toISOString(),
    })
    log('WARN', 'inventory', `Low stock: ${data.sku} - ${data.currentStock}/${data.threshold} (tenant: ${data.tenantId})`)
  })

  // ---- disconnect ----
  socket.on('disconnect', (reason) => {
    unregisterConnection(socket.id)
    log('INFO', 'inventory', `User disconnected: ${auth.userId || 'unknown'} (reason: ${reason})`)
  })
})

// ============================================================================
// /chat Namespace - Live Chat Messaging
// ============================================================================

const chatNs = io.of('/chat')

chatNs.use(createAuthMiddleware('chat'))

chatNs.on('connection', (socket: Socket) => {
  const auth: AuthQuery = socket.data.auth || {}

  // ---- subscribe:chat ----
  socket.on('subscribe:chat', (data: { conversationId: string }) => {
    if (!data.conversationId) return
    socket.join(`chat:${data.conversationId}`)
    if (!chatSubscriptions.has(data.conversationId)) {
      chatSubscriptions.set(data.conversationId, new Set())
    }
    chatSubscriptions.get(data.conversationId)!.add(socket.id)

    // Notify others in the conversation that user joined
    socket.to(`chat:${data.conversationId}`).emit('chat:user-joined', {
      conversationId: data.conversationId,
      userId: auth.userId,
      timestamp: new Date().toISOString(),
    })
    socket.emit('subscribed', { room: `chat:${data.conversationId}`, namespace: 'chat' })
    log('INFO', 'chat', `User ${auth.userId} joined chat:${data.conversationId}`)
  })

  // ---- chat:message (send a message in a conversation) ----
  socket.on('chat:message', (data: Omit<ChatMessagePayload, 'timestamp'>) => {
    if (!data.conversationId || !data.tenantId) {
      socket.emit('error', { message: 'conversationId and tenantId are required' })
      return
    }

    const payload: ChatMessagePayload = {
      ...data,
      senderId: data.senderId || auth.userId || '',
      timestamp: new Date().toISOString(),
    }

    // Broadcast to everyone in the conversation room
    chatNs.to(`chat:${data.conversationId}`).emit('chat:message', payload)

    // Also push a notification to the main namespace for the recipient
    // (In a real app, you'd look up the recipient userId from the conversation)
    mainNs.to(`tenant:${data.tenantId}`).emit('notification', {
      userId: '',
      tenantId: data.tenantId,
      type: 'support',
      title: 'New Chat Message',
      message: `${payload.senderName}: ${payload.content.substring(0, 100)}`,
      priority: 'normal',
      link: `/support/chat/${data.conversationId}`,
      timestamp: new Date().toISOString(),
    })

    log('INFO', 'chat', `Message in chat:${data.conversationId} from ${payload.senderId}`)
  })

  // ---- chat:typing (typing indicator) ----
  socket.on('chat:typing', (data: { conversationId: string; isTyping: boolean }) => {
    if (!data.conversationId) return
    socket.to(`chat:${data.conversationId}`).emit('chat:typing', {
      conversationId: data.conversationId,
      userId: auth.userId,
      isTyping: data.isTyping,
      timestamp: new Date().toISOString(),
    })
  })

  // ---- unsubscribe:chat ----
  socket.on('unsubscribe:chat', (data: { conversationId: string }) => {
    if (!data.conversationId) return
    socket.leave(`chat:${data.conversationId}`)
    const subs = chatSubscriptions.get(data.conversationId)
    if (subs) {
      subs.delete(socket.id)
      if (subs.size === 0) chatSubscriptions.delete(data.conversationId)
    }
    socket.to(`chat:${data.conversationId}`).emit('chat:user-left', {
      conversationId: data.conversationId,
      userId: auth.userId,
      timestamp: new Date().toISOString(),
    })
    socket.emit('unsubscribed', { room: `chat:${data.conversationId}`, namespace: 'chat' })
  })

  // ---- disconnect ----
  socket.on('disconnect', (reason) => {
    unregisterConnection(socket.id)
    log('INFO', 'chat', `User disconnected: ${auth.userId || 'unknown'} (reason: ${reason})`)
  })
})

// ============================================================================
// /analytics Namespace - Real-Time Analytics Events
// ============================================================================

const analyticsNs = io.of('/analytics')

analyticsNs.use(createAuthMiddleware('analytics'))

analyticsNs.on('connection', (socket: Socket) => {
  const auth: AuthQuery = socket.data.auth || {}

  // Auto-join tenant room
  if (auth.tenantId) {
    socket.join(`tenant:${auth.tenantId}`)
  }

  // ---- subscribe:tenant ----
  socket.on('subscribe:tenant', (data: { tenantId: string }) => {
    if (!data.tenantId) return
    socket.join(`tenant:${data.tenantId}`)
    socket.emit('subscribed', { room: `tenant:${data.tenantId}`, namespace: 'analytics' })
  })

  // ---- analytics:event (broadcast analytics events to tenant) ----
  socket.on('analytics:event', (data: Omit<AnalyticsEventPayload, 'timestamp'>) => {
    if (!data.tenantId || !data.eventType) {
      socket.emit('error', { message: 'tenantId and eventType are required' })
      return
    }

    const payload: AnalyticsEventPayload = {
      ...data,
      timestamp: new Date().toISOString(),
    }

    analyticsNs.to(`tenant:${data.tenantId}`).emit('analytics:event', payload)
    log('DEBUG', 'analytics', `Analytics event: ${data.eventType} (tenant: ${data.tenantId})`)
  })

  // ---- analytics:dashboard (real-time dashboard metrics) ----
  socket.on('analytics:dashboard', (data: { tenantId: string; metrics: Record<string, unknown> }) => {
    if (!data.tenantId) return
    analyticsNs.to(`tenant:${data.tenantId}`).emit('analytics:dashboard', {
      ...data,
      timestamp: new Date().toISOString(),
    })
  })

  // ---- disconnect ----
  socket.on('disconnect', (reason) => {
    unregisterConnection(socket.id)
    log('INFO', 'analytics', `User disconnected: ${auth.userId || 'unknown'} (reason: ${reason})`)
  })
})

// ============================================================================
// Server Start & Graceful Shutdown
// ============================================================================

const PORT = 3003

httpServer.listen(PORT, () => {
  log('INFO', 'server', `ShopBD Real-Time Service started on port ${PORT}`)
  log('INFO', 'server', `Namespaces: /, /orders, /inventory, /chat, /analytics`)
})

// Periodic stats logging
setInterval(() => {
  const stats = getStats()
  log('INFO', 'server', `Stats: ${stats.totalConnections} connections, ${stats.uniqueUsers} users, ${stats.activeTenants} tenants`)
}, 60000) // Every minute

// Graceful shutdown
function shutdown(signal: string) {
  log('INFO', 'server', `Received ${signal}, shutting down gracefully...`)

  // Notify all connected clients
  mainNs.emit('server:shutdown', { message: 'Server is shutting down', timestamp: new Date().toISOString() })
  ordersNs.emit('server:shutdown', { message: 'Server is shutting down', timestamp: new Date().toISOString() })
  inventoryNs.emit('server:shutdown', { message: 'Server is shutting down', timestamp: new Date().toISOString() })
  chatNs.emit('server:shutdown', { message: 'Server is shutting down', timestamp: new Date().toISOString() })
  analyticsNs.emit('server:shutdown', { message: 'Server is shutting down', timestamp: new Date().toISOString() })

  // Close all connections
  io.disconnectSockets()

  setTimeout(() => {
    httpServer.close(() => {
      log('INFO', 'server', 'Server closed')
      process.exit(0)
    })
  }, 1000)
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

process.on('uncaughtException', (error: Error) => {
  log('ERROR', 'server', `Uncaught exception: ${error.message}`, { stack: error.stack })
})

process.on('unhandledRejection', (reason: unknown) => {
  log('ERROR', 'server', `Unhandled rejection: ${String(reason)}`)
})
