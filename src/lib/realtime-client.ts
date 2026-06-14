import { io, Socket } from 'socket.io-client'

// ============================================================================
// Types
// ============================================================================

export interface NotificationPayload {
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

export interface OrderUpdatePayload {
  orderId: string
  tenantId: string
  status: string
  previousStatus?: string
  updatedAt: string
  updatedBy?: string
  metadata?: Record<string, unknown>
}

export interface OrderCreatedPayload {
  orderId: string
  tenantId: string
  order: Record<string, unknown>
  timestamp: string
}

export interface InventoryUpdatePayload {
  productId: string
  tenantId: string
  sku: string
  previousStock: number
  currentStock: number
  warehouseId?: string
  reason?: string
  updatedAt: string
}

export interface LowStockPayload {
  productId: string
  tenantId: string
  sku: string
  productName: string
  currentStock: number
  threshold: number
  warehouseId?: string
  alertedAt: string
}

export interface ChatMessagePayload {
  conversationId: string
  tenantId: string
  messageId: string
  senderId: string
  senderName: string
  content: string
  type: 'text' | 'image' | 'file' | 'system'
  timestamp: string
}

export interface ChatTypingPayload {
  conversationId: string
  userId: string
  isTyping: boolean
  timestamp: string
}

export interface AnalyticsEventPayload {
  tenantId: string
  eventType: string
  data: Record<string, unknown>
  timestamp: string
  source?: string
}

export interface ServerShutdownPayload {
  message: string
  timestamp: string
}

export interface SubscribedPayload {
  room: string
  namespace?: string
  timestamp: string
}

// ============================================================================
// Connection State
// ============================================================================

const REALTIME_PORT = 3003
const CONNECTION_PATH = '/'

type NamespaceType = '' | '/orders' | '/inventory' | '/chat' | '/analytics'

interface SocketConnection {
  socket: Socket
  namespace: NamespaceType
}

const connections = new Map<string, SocketConnection>()
let mainSocket: Socket | null = null

// ============================================================================
// Helper: Create Socket Connection
// ============================================================================

function createSocketConnection(
  namespace: NamespaceType,
  tenantId?: string,
  userId?: string,
  token?: string,
  role?: string
): Socket {
  const key = namespace || 'main'

  // Return existing connection if available and connected
  const existing = connections.get(key)
  if (existing && existing.socket.connected) {
    return existing.socket
  }

  // Clean up existing disconnected socket
  if (existing) {
    existing.socket.disconnect()
    connections.delete(key)
  }

  // Build the query string for the gateway
  const queryParams: Record<string, string> = {
    XTransformPort: String(REALTIME_PORT),
  }

  if (tenantId) queryParams.tenantId = tenantId
  if (userId) queryParams.userId = userId
  if (token) queryParams.token = token
  if (role) queryParams.role = role

  // Namespace path - for non-main namespaces, we need to append the namespace
  // The path must remain '/' for Caddy, and namespace goes in the socket.io namespace
  const namespacePath = namespace === '' ? '/' : namespace

  const socket = io(namespacePath, {
    path: CONNECTION_PATH,
    query: queryParams,
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 10000,
    forceNew: true,
    autoConnect: true,
  })

  socket.on('connect', () => {
    // Connection established for namespace
  })

  socket.on('disconnect', (reason) => {
    // Disconnected from namespace
  })

  socket.on('connect_error', (error) => {
    console.error(`[RealtimeClient] Connection error for namespace ${key}:`, error.message)
  })

  connections.set(key, { socket, namespace })
  return socket
}

// ============================================================================
// Public API: getRealtimeClient
// ============================================================================

/**
 * Creates or returns an existing Socket.IO connection to the realtime service.
 * Uses the gateway-compatible URL format: "/?XTransformPort=3003"
 *
 * @param tenantId - The tenant ID for multi-tenant isolation
 * @param userId - The user ID for targeted notifications
 * @param token - Authentication token (JWT)
 * @param role - User role (admin, vendor, user)
 * @returns Socket.IO client instance
 */
export function getRealtimeClient(
  tenantId?: string,
  userId?: string,
  token?: string,
  role?: string
): Socket {
  if (mainSocket && mainSocket.connected) {
    return mainSocket
  }

  mainSocket = createSocketConnection('', tenantId, userId, token, role)
  return mainSocket
}

// ============================================================================
// Public API: subscribeToOrder
// ============================================================================

/**
 * Subscribe to order status updates for a specific order.
 * Listens for both order:updated and order:created events.
 *
 * @param orderId - The order ID to subscribe to
 * @param callback - Callback function invoked on order updates
 * @param tenantId - Optional tenant ID (used if main connection not established)
 * @param userId - Optional user ID (used if main connection not established)
 * @returns Unsubscribe function
 */
export function subscribeToOrder(
  orderId: string,
  callback: (data: OrderUpdatePayload | OrderCreatedPayload) => void,
  tenantId?: string,
  userId?: string
): () => void {
  // Use orders namespace for more specific order events
  const ordersSocket = createSocketConnection('/orders', tenantId, userId)

  const onUpdated = (data: OrderUpdatePayload) => callback(data)
  const onCreated = (data: OrderCreatedPayload) => callback(data)

  ordersSocket.on('order:updated', onUpdated)
  ordersSocket.on('order:created', onCreated)

  // Subscribe to the specific order room
  ordersSocket.emit('subscribe:order', { orderId })

  // Also subscribe via main namespace for general notifications
  const main = getRealtimeClient(tenantId, userId)
  main.emit('subscribe:order', { orderId })

  // Return unsubscribe function
  return () => {
    ordersSocket.off('order:updated', onUpdated)
    ordersSocket.off('order:created', onCreated)
    ordersSocket.emit('unsubscribe:order', { orderId })
    main.emit('unsubscribe:order', { orderId })
  }
}

// ============================================================================
// Public API: subscribeToChat
// ============================================================================

/**
 * Subscribe to chat messages for a specific conversation.
 * Listens for chat:message, chat:typing, and chat:user-joined events.
 *
 * @param conversationId - The conversation ID to subscribe to
 * @param callback - Callback function invoked on new chat messages
 * @param tenantId - Optional tenant ID
 * @param userId - Optional user ID
 * @returns Unsubscribe function
 */
export function subscribeToChat(
  conversationId: string,
  callback: (data: ChatMessagePayload) => void,
  tenantId?: string,
  userId?: string
): () => void {
  const chatSocket = createSocketConnection('/chat', tenantId, userId)

  const onMessage = (data: ChatMessagePayload) => callback(data)

  chatSocket.on('chat:message', onMessage)

  // Subscribe to the specific chat room
  chatSocket.emit('subscribe:chat', { conversationId })

  // Return unsubscribe function
  return () => {
    chatSocket.off('chat:message', onMessage)
    chatSocket.emit('unsubscribe:chat', { conversationId })
  }
}

/**
 * Subscribe to typing indicators for a specific chat conversation.
 *
 * @param conversationId - The conversation ID
 * @param callback - Callback function invoked on typing events
 * @param tenantId - Optional tenant ID
 * @param userId - Optional user ID
 * @returns Unsubscribe function
 */
export function subscribeToChatTyping(
  conversationId: string,
  callback: (data: ChatTypingPayload) => void,
  tenantId?: string,
  userId?: string
): () => void {
  const chatSocket = createSocketConnection('/chat', tenantId, userId)

  const onTyping = (data: ChatTypingPayload) => callback(data)

  chatSocket.on('chat:typing', onTyping)

  return () => {
    chatSocket.off('chat:typing', onTyping)
  }
}

/**
 * Send a chat message to a conversation.
 *
 * @param conversationId - The conversation ID
 * @param tenantId - The tenant ID
 * @param senderId - The sender's user ID
 * @param senderName - The sender's display name
 * @param content - The message content
 * @param type - Message type (text, image, file, system)
 */
export function sendChatMessage(
  conversationId: string,
  tenantId: string,
  senderId: string,
  senderName: string,
  content: string,
  type: 'text' | 'image' | 'file' | 'system' = 'text'
): void {
  const chatSocket = createSocketConnection('/chat', tenantId, senderId)

  chatSocket.emit('chat:message', {
    conversationId,
    tenantId,
    messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    senderId,
    senderName,
    content,
    type,
  })
}

/**
 * Send typing indicator for a chat conversation.
 *
 * @param conversationId - The conversation ID
 * @param isTyping - Whether the user is currently typing
 * @param tenantId - Optional tenant ID
 * @param userId - Optional user ID
 */
export function sendTypingIndicator(
  conversationId: string,
  isTyping: boolean,
  tenantId?: string,
  userId?: string
): void {
  const chatSocket = createSocketConnection('/chat', tenantId, userId)
  chatSocket.emit('chat:typing', { conversationId, isTyping })
}

// ============================================================================
// Public API: subscribeToNotifications
// ============================================================================

/**
 * Subscribe to push notifications for a specific user.
 * Listens for notification events targeted at the user.
 *
 * @param userId - The user ID to receive notifications for
 * @param callback - Callback function invoked on new notifications
 * @param tenantId - Optional tenant ID for additional tenant-wide notifications
 * @returns Unsubscribe function
 */
export function subscribeToNotifications(
  userId: string,
  callback: (data: NotificationPayload) => void,
  tenantId?: string
): () => void {
  const main = getRealtimeClient(tenantId, userId)

  const onNotification = (data: NotificationPayload) => callback(data)

  main.on('notification', onNotification)

  // If tenantId provided, ensure we're in the tenant room
  if (tenantId) {
    main.emit('subscribe:tenant', { tenantId })
  }

  return () => {
    main.off('notification', onNotification)
  }
}

// ============================================================================
// Public API: subscribeToInventory
// ============================================================================

/**
 * Subscribe to inventory updates for a specific tenant.
 * Listens for inventory:updated and inventory:low-stock events.
 *
 * @param tenantId - The tenant ID to receive inventory updates for
 * @param callback - Callback function invoked on inventory changes
 * @param userId - Optional user ID
 * @returns Unsubscribe function
 */
export function subscribeToInventory(
  tenantId: string,
  callback: (data: InventoryUpdatePayload | LowStockPayload) => void,
  userId?: string
): () => void {
  const inventorySocket = createSocketConnection('/inventory', tenantId, userId)

  const onUpdated = (data: InventoryUpdatePayload) => callback(data)
  const onLowStock = (data: LowStockPayload) => callback(data)

  inventorySocket.on('inventory:updated', onUpdated)
  inventorySocket.on('inventory:low-stock', onLowStock)

  // Subscribe to the tenant room
  inventorySocket.emit('subscribe:tenant', { tenantId })

  return () => {
    inventorySocket.off('inventory:updated', onUpdated)
    inventorySocket.off('inventory:low-stock', onLowStock)
  }
}

// ============================================================================
// Public API: subscribeToAnalytics
// ============================================================================

/**
 * Subscribe to real-time analytics events for a specific tenant.
 *
 * @param tenantId - The tenant ID
 * @param callback - Callback function invoked on analytics events
 * @param userId - Optional user ID
 * @returns Unsubscribe function
 */
export function subscribeToAnalytics(
  tenantId: string,
  callback: (data: AnalyticsEventPayload) => void,
  userId?: string
): () => void {
  const analyticsSocket = createSocketConnection('/analytics', tenantId, userId)

  const onEvent = (data: AnalyticsEventPayload) => callback(data)

  analyticsSocket.on('analytics:event', onEvent)

  // Subscribe to the tenant room
  analyticsSocket.emit('subscribe:tenant', { tenantId })

  return () => {
    analyticsSocket.off('analytics:event', onEvent)
  }
}

// ============================================================================
// Public API: emitOrderCreated
// ============================================================================

/**
 * Emit an order:created event to notify tenant members about a new order.
 *
 * @param orderId - The order ID
 * @param tenantId - The tenant ID
 * @param order - The order data
 * @param userId - Optional user ID
 */
export function emitOrderCreated(
  orderId: string,
  tenantId: string,
  order: Record<string, unknown>,
  userId?: string
): void {
  const ordersSocket = createSocketConnection('/orders', tenantId, userId)
  ordersSocket.emit('order:created', { orderId, tenantId, order })
}

// ============================================================================
// Public API: emitOrderUpdated
// ============================================================================

/**
 * Emit an order:updated event to notify about order status changes.
 *
 * @param data - The order update payload
 * @param userId - Optional user ID
 */
export function emitOrderUpdated(
  data: Omit<OrderUpdatePayload, 'updatedAt'>,
  userId?: string
): void {
  const ordersSocket = createSocketConnection('/orders', data.tenantId, userId)
  ordersSocket.emit('order:updated', {
    ...data,
    updatedAt: new Date().toISOString(),
  })
}

// ============================================================================
// Public API: emitInventoryUpdated
// ============================================================================

/**
 * Emit an inventory:updated event for stock level changes.
 *
 * @param data - The inventory update payload
 * @param userId - Optional user ID
 */
export function emitInventoryUpdated(
  data: Omit<InventoryUpdatePayload, 'updatedAt'>,
  userId?: string
): void {
  const inventorySocket = createSocketConnection('/inventory', data.tenantId, userId)
  inventorySocket.emit('inventory:updated', {
    ...data,
    updatedAt: new Date().toISOString(),
  })
}

// ============================================================================
// Public API: emitLowStockAlert
// ============================================================================

/**
 * Emit an inventory:low-stock alert.
 *
 * @param data - The low stock payload
 * @param userId - Optional user ID
 */
export function emitLowStockAlert(
  data: Omit<LowStockPayload, 'alertedAt'>,
  userId?: string
): void {
  const inventorySocket = createSocketConnection('/inventory', data.tenantId, userId)
  inventorySocket.emit('inventory:low-stock', {
    ...data,
    alertedAt: new Date().toISOString(),
  })
}

// ============================================================================
// Public API: emitAnalyticsEvent
// ============================================================================

/**
 * Emit an analytics:event for real-time tracking.
 *
 * @param data - The analytics event payload (without timestamp)
 * @param userId - Optional user ID
 */
export function emitAnalyticsEvent(
  data: Omit<AnalyticsEventPayload, 'timestamp'>,
  userId?: string
): void {
  const analyticsSocket = createSocketConnection('/analytics', data.tenantId, userId)
  analyticsSocket.emit('analytics:event', {
    ...data,
    timestamp: new Date().toISOString(),
  })
}

// ============================================================================
// Public API: disconnect
// ============================================================================

/**
 * Disconnect all active Socket.IO connections and clean up.
 */
export function disconnect(): void {
  const entries = Array.from(connections.entries())
  for (const [key, connection] of entries) {
    // Disconnecting namespace
    connection.socket.disconnect()
  }
  connections.clear()
  mainSocket = null
}

// ============================================================================
// Public API: getConnectionStatus
// ============================================================================

/**
 * Get the connection status of all active socket connections.
 *
 * @returns Object mapping namespace to connection status
 */
export function getConnectionStatus(): Record<string, boolean> {
  const status: Record<string, boolean> = {}
  connections.forEach((connection, key) => {
    status[key] = connection.socket.connected
  })
  return status
}

// ============================================================================
// Public API: isConnected
// ============================================================================

/**
 * Check if the main socket connection is active.
 *
 * @returns True if connected, false otherwise
 */
export function isConnected(): boolean {
  return mainSocket?.connected ?? false
}
