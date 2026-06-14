// ============ PLUGIN EXECUTION ENGINE - COMMERCEOS ============
// Complete plugin lifecycle, sandbox execution, permissions, hooks, messaging,
// dependency resolution, and monetization support

import { cache, createCache } from '@/lib/cache';
import { db } from '@/lib/db';
import { eventBus } from '@/lib/event-bus';
import { observability, createLogger } from '@/lib/observability';

// ============ TYPES ============

export type PluginLifecycleState = 'uninstalled' | 'installed' | 'activated' | 'deactivated' | 'error';

export type MonetizationTier = 'free' | 'paid' | 'freemium';

export type PermissionName =
  | 'storage.read'
  | 'storage.write'
  | 'network.request'
  | 'ui.render'
  | 'hooks.register'
  | 'events.publish'
  | 'events.subscribe'
  | 'database.read'
  | 'database.write'
  | 'cache.read'
  | 'cache.write'
  | 'tenant.config'
  | 'orders.read'
  | 'orders.write'
  | 'products.read'
  | 'products.write'
  | 'customers.read'
  | 'customers.write';

export interface PluginPermission {
  name: PermissionName;
  description: string;
  granted: boolean;
}

export interface PluginManifest {
  id: string;
  name: string;
  slug: string;
  version: string;
  description?: string;
  author?: string;
  category?: string;
  icon?: string;
  permissions: PluginPermission[];
  dependencies?: PluginDependency[];
  monetization: PluginMonetization;
  hooks?: string[];
  configSchema?: Record<string, unknown>;
  entryPoint?: string;
}

export interface PluginDependency {
  pluginId: string;
  versionRange: string; // semver range e.g. "^1.0.0", ">=2.0.0"
  required: boolean;
}

export interface PluginMonetization {
  tier: MonetizationTier;
  price?: number;
  currency?: string;
  trialDays?: number;
  features?: { free: string[]; premium: string[] };
  licenseKeyRequired: boolean;
}

export interface LicenseInfo {
  key: string;
  pluginId: string;
  tenantId: string;
  valid: boolean;
  expiresAt: Date | null;
  activatedAt: Date;
  metadata?: Record<string, unknown>;
}

export interface HookRegistration {
  id: string;
  pluginId: string;
  hookName: string;
  handler: HookHandler;
  priority: number;
}

export type HookHandler = (context: HookContext) => Promise<HookContext> | HookContext;

export interface HookContext {
  operation: string;
  data: Record<string, unknown>;
  metadata: Record<string, unknown>;
  aborted: boolean;
  abortReason?: string;
}

export interface PluginMessage {
  id: string;
  fromPlugin: string;
  toPlugin: string;
  type: string;
  payload: Record<string, unknown>;
  timestamp: number;
}

export interface SandboxAPI {
  storage: {
    get: (key: string) => Promise<unknown>;
    set: (key: string, value: unknown, ttlMs?: number) => Promise<void>;
    delete: (key: string) => Promise<void>;
  };
  hooks: {
    register: (hookName: string, handler: HookHandler, priority?: number) => string;
    unregister: (registrationId: string) => void;
  };
  events: {
    publish: (type: string, payload: Record<string, unknown>) => Promise<void>;
    subscribe: (type: string, handler: (payload: Record<string, unknown>) => Promise<void>) => () => void;
  };
  messaging: {
    send: (toPlugin: string, type: string, payload: Record<string, unknown>) => void;
    onMessage: (type: string, handler: (message: PluginMessage) => void) => () => void;
  };
  cache: {
    get: (key: string) => unknown;
    set: (key: string, value: unknown, ttlMs?: number) => void;
  };
  logger: {
    info: (message: string, data?: Record<string, unknown>) => void;
    warn: (message: string, data?: Record<string, unknown>) => void;
    error: (message: string, error?: Error, data?: Record<string, unknown>) => void;
  };
  database: {
    query: (table: string, where?: Record<string, unknown>, options?: { limit?: number; offset?: number }) => Promise<unknown[]>;
  };
}

export interface PluginRegistryEntry {
  manifest: PluginManifest;
  state: PluginLifecycleState;
  installedAt?: Date;
  activatedAt?: Date;
  config: Record<string, unknown>;
  licenseInfo?: LicenseInfo;
}

// ============ PLUGIN CACHE ============

const pluginCache = createCache({
  defaultTtl: 5 * 60 * 1000,
  maxEntries: 200,
  cleanupInterval: 60 * 1000,
});

// ============ PLUGIN ENGINE ============

class PluginEngine {
  private registry: Map<string, PluginRegistryEntry> = new Map();
  private hooks: Map<string, HookRegistration[]> = new Map();
  private messageHandlers: Map<string, Map<string, (message: PluginMessage) => void>> = new Map();
  private logger = createLogger('plugin-engine');
  private pluginStorage: Map<string, Map<string, { value: unknown; expiresAt?: number }>> = new Map();

  // ============ PLUGIN REGISTRY ============

  /** Register a plugin from its manifest */
  registerPlugin(manifest: PluginManifest): { success: boolean; error?: string } {
    if (this.registry.has(manifest.id)) {
      return { success: false, error: `Plugin ${manifest.id} is already registered` };
    }

    // Validate manifest
    const validation = this.validateManifest(manifest);
    if (!validation.valid) {
      return { success: false, error: validation.error! };
    }

    this.registry.set(manifest.id, {
      manifest,
      state: 'uninstalled',
      config: {},
    });

    this.logger.info('Plugin registered', { pluginId: manifest.id, pluginName: manifest.name });
    observability.metrics.counter('plugin.registered', 'Plugin registrations', { pluginId: manifest.id });

    // Invalidate cache
    pluginCache.invalidatePattern('plugins:*');

    return { success: true };
  }

  /** Unregister a plugin (must be uninstalled first) */
  unregisterPlugin(pluginId: string): { success: boolean; error?: string } {
    const entry = this.registry.get(pluginId);
    if (!entry) {
      return { success: false, error: `Plugin ${pluginId} is not registered` };
    }

    if (entry.state !== 'uninstalled') {
      return { success: false, error: `Plugin ${pluginId} must be uninstalled before unregistering` };
    }

    this.registry.delete(pluginId);
    this.pluginStorage.delete(pluginId);

    this.logger.info('Plugin unregistered', { pluginId });
    observability.metrics.counter('plugin.unregistered', 'Plugin unregistrations', { pluginId });

    pluginCache.invalidatePattern('plugins:*');

    return { success: true };
  }

  /** Get a registered plugin */
  getRegisteredPlugin(pluginId: string): PluginRegistryEntry | undefined {
    return this.registry.get(pluginId);
  }

  /** Get all registered plugins */
  getAllRegisteredPlugins(): PluginRegistryEntry[] {
    return Array.from(this.registry.values());
  }

  /** Get plugin version */
  getPluginVersion(pluginId: string): string | undefined {
    return this.registry.get(pluginId)?.manifest.version;
  }

  // ============ PLUGIN LIFECYCLE ============

  /** Install a plugin for a tenant */
  async installPlugin(
    pluginId: string,
    tenantId: string,
    options?: { config?: Record<string, unknown>; licenseKey?: string }
  ): Promise<{ success: boolean; error?: string; tenantPluginId?: string }> {
    const entry = this.registry.get(pluginId);
    if (!entry) {
      return { success: false, error: `Plugin ${pluginId} is not registered` };
    }

    if (entry.state !== 'uninstalled') {
      return { success: false, error: `Plugin ${pluginId} is already installed` };
    }

    // Check if already installed in DB for this tenant
    const existing = await db.tenantPlugin.findUnique({
      where: { tenantId_pluginId: { tenantId, pluginId } },
    });
    if (existing) {
      return { success: false, error: `Plugin ${pluginId} is already installed for tenant ${tenantId}` };
    }

    // Resolve dependencies
    const depResult = await this.resolveDependencies(pluginId, tenantId);
    if (!depResult.satisfied) {
      return { success: false, error: `Unsatisfied dependencies: ${depResult.missing.join(', ')}` };
    }

    // Validate license for paid plugins
    if (entry.manifest.monetization.licenseKeyRequired) {
      if (!options?.licenseKey) {
        return { success: false, error: `License key required for plugin ${pluginId}` };
      }
      const licenseResult = await this.validateLicenseKey(pluginId, tenantId, options.licenseKey);
      if (!licenseResult.valid) {
        return { success: false, error: `Invalid license key: ${licenseResult.error}` };
      }
      entry.licenseInfo = licenseResult.info!;
    }

    // Install in DB
    const tenantPlugin = await db.tenantPlugin.create({
      data: {
        tenantId,
        pluginId,
        status: 'active',
        config: JSON.stringify(options?.config || {}),
        installedAt: new Date(),
      } as never,
    });

    // Increment download count
    await db.plugin.update({
      where: { id: pluginId },
      data: { downloads: { increment: 1 } },
    });

    // Update in-memory state
    entry.state = 'installed';
    entry.installedAt = new Date();
    entry.config = options?.config || {};

    // Initialize plugin storage
    this.pluginStorage.set(pluginId, new Map());

    this.logger.info('Plugin installed', { pluginId, tenantId });
    observability.metrics.counter('plugin.installed', 'Plugin installations', { pluginId, tenantId });

    // Publish event
    await eventBus.publish({
      type: 'system.health_check',
      payload: {
        service: 'plugin-engine',
        status: 'plugin_installed',
        latencyMs: 0,
      },
    } as never);

    // Auto-activate if no license or license is valid
    if (!entry.manifest.monetization.licenseKeyRequired || entry.licenseInfo?.valid) {
      await this.activatePlugin(pluginId, tenantId);
    }

    pluginCache.invalidatePattern('plugins:*');
    pluginCache.invalidatePattern(`tenant:${tenantId}:plugins:*`);

    return { success: true, tenantPluginId: tenantPlugin.id };
  }

  /** Activate a previously installed/deactivated plugin */
  async activatePlugin(pluginId: string, tenantId: string): Promise<{ success: boolean; error?: string }> {
    const entry = this.registry.get(pluginId);
    if (!entry) {
      return { success: false, error: `Plugin ${pluginId} is not registered` };
    }

    if (entry.state === 'activated') {
      return { success: false, error: `Plugin ${pluginId} is already activated` };
    }

    if (entry.state === 'uninstalled') {
      return { success: false, error: `Plugin ${pluginId} must be installed first` };
    }

    // Check license validity for paid plugins
    if (entry.manifest.monetization.licenseKeyRequired && entry.licenseInfo) {
      if (entry.licenseInfo.expiresAt && entry.licenseInfo.expiresAt < new Date()) {
        return { success: false, error: `License for plugin ${pluginId} has expired` };
      }
    }

    // Check trial period
    if (entry.manifest.monetization.tier === 'freemium' && entry.manifest.monetization.trialDays) {
      const installedAt = entry.installedAt;
      if (installedAt) {
        const trialEnd = new Date(installedAt.getTime() + entry.manifest.monetization.trialDays * 24 * 60 * 60 * 1000);
        if (trialEnd < new Date() && !entry.licenseInfo?.valid) {
          return { success: false, error: `Trial period for plugin ${pluginId} has expired` };
        }
      }
    }

    // Update DB
    await db.tenantPlugin.updateMany({
      where: { pluginId, tenantId },
      data: { status: 'active' },
    });

    // Update in-memory state
    entry.state = 'activated';
    entry.activatedAt = new Date();

    this.logger.info('Plugin activated', { pluginId, tenantId });
    observability.metrics.counter('plugin.activated', 'Plugin activations', { pluginId, tenantId });

    pluginCache.invalidatePattern(`tenant:${tenantId}:plugins:*`);

    return { success: true };
  }

  /** Deactivate a plugin (keeps it installed) */
  async deactivatePlugin(pluginId: string, tenantId: string): Promise<{ success: boolean; error?: string }> {
    const entry = this.registry.get(pluginId);
    if (!entry) {
      return { success: false, error: `Plugin ${pluginId} is not registered` };
    }

    if (entry.state !== 'activated') {
      return { success: false, error: `Plugin ${pluginId} is not activated` };
    }

    // Unregister all hooks for this plugin
    for (const [hookName, registrations] of this.hooks.entries()) {
      const filtered = registrations.filter((r) => r.pluginId !== pluginId);
      this.hooks.set(hookName, filtered);
    }

    // Clear message handlers
    this.messageHandlers.delete(pluginId);

    // Update DB
    await db.tenantPlugin.updateMany({
      where: { pluginId, tenantId },
      data: { status: 'disabled' },
    });

    // Update in-memory state
    entry.state = 'deactivated';

    this.logger.info('Plugin deactivated', { pluginId, tenantId });
    observability.metrics.counter('plugin.deactivated', 'Plugin deactivations', { pluginId, tenantId });

    pluginCache.invalidatePattern(`tenant:${tenantId}:plugins:*`);

    return { success: true };
  }

  /** Uninstall a plugin completely */
  async uninstallPlugin(pluginId: string, tenantId: string): Promise<{ success: boolean; error?: string }> {
    const entry = this.registry.get(pluginId);
    if (!entry) {
      return { success: false, error: `Plugin ${pluginId} is not registered` };
    }

    if (entry.state === 'uninstalled') {
      return { success: false, error: `Plugin ${pluginId} is already uninstalled` };
    }

    // Deactivate first if still active
    if (entry.state === 'activated') {
      await this.deactivatePlugin(pluginId, tenantId);
    }

    // Remove from DB
    await db.tenantPlugin.deleteMany({
      where: { pluginId, tenantId },
    });

    // Clean up storage
    this.pluginStorage.delete(pluginId);

    // Update in-memory state
    entry.state = 'uninstalled';
    entry.installedAt = undefined;
    entry.activatedAt = undefined;
    entry.licenseInfo = undefined;

    this.logger.info('Plugin uninstalled', { pluginId, tenantId });
    observability.metrics.counter('plugin.uninstalled', 'Plugin uninstallations', { pluginId, tenantId });

    pluginCache.invalidatePattern('plugins:*');
    pluginCache.invalidatePattern(`tenant:${tenantId}:plugins:*`);

    return { success: true };
  }

  /** Get the lifecycle state of a plugin */
  getPluginState(pluginId: string): PluginLifecycleState | undefined {
    return this.registry.get(pluginId)?.state;
  }

  // ============ SANDBOX EXECUTION ============

  /** Create a sandboxed API surface for a plugin */
  createSandbox(pluginId: string, tenantId: string): SandboxAPI {
    const entry = this.registry.get(pluginId);
    if (!entry) {
      throw new Error(`Plugin ${pluginId} is not registered`);
    }

    const permissions = entry.manifest.permissions;
    const permissionNames = new Set(permissions.filter((p) => p.granted).map((p) => p.name));
    const pluginLogger = createLogger(`plugin:${pluginId}`);

    const checkPermission = (perm: PermissionName, action: string): void => {
      if (!permissionNames.has(perm)) {
        throw new Error(`Plugin ${pluginId} does not have permission: ${perm} (action: ${action})`);
      }
    };

    return {
      storage: {
        get: async (key: string): Promise<unknown> => {
          checkPermission('storage.read', 'storage.get');
          const store = this.pluginStorage.get(pluginId);
          if (!store) return undefined;
          const item = store.get(key);
          if (!item) return undefined;
          if (item.expiresAt && item.expiresAt < Date.now()) {
            store.delete(key);
            return undefined;
          }
          return item.value;
        },
        set: async (key: string, value: unknown, ttlMs?: number): Promise<void> => {
          checkPermission('storage.write', 'storage.set');
          let store = this.pluginStorage.get(pluginId);
          if (!store) {
            store = new Map();
            this.pluginStorage.set(pluginId, store);
          }
          store.set(key, {
            value,
            expiresAt: ttlMs ? Date.now() + ttlMs : undefined,
          });
        },
        delete: async (key: string): Promise<void> => {
          checkPermission('storage.write', 'storage.delete');
          this.pluginStorage.get(pluginId)?.delete(key);
        },
      },

      hooks: {
        register: (hookName: string, handler: HookHandler, priority = 0): string => {
          checkPermission('hooks.register', 'hooks.register');
          return this.registerHook(pluginId, hookName, handler, priority);
        },
        unregister: (registrationId: string): void => {
          this.unregisterHook(registrationId);
        },
      },

      events: {
        publish: async (type: string, payload: Record<string, unknown>): Promise<void> => {
          checkPermission('events.publish', 'events.publish');
          await eventBus.publish({
            type: 'system.health_check' as never,
            payload: {
              service: `plugin:${pluginId}`,
              status: type,
              latencyMs: 0,
              tenantId,
              ...payload,
            },
          });
        },
        subscribe: (type: string, handler: (payload: Record<string, unknown>) => Promise<void>): (() => void) => {
          checkPermission('events.subscribe', 'events.subscribe');
          return eventBus.subscribe('system.health_check' as never, async (event) => {
            const payload = event.payload as Record<string, unknown>;
            if (payload.service === `plugin:${pluginId}` || payload.pluginBroadcast) {
              await handler(payload);
            }
          });
        },
      },

      messaging: {
        send: (toPlugin: string, type: string, payload: Record<string, unknown>): void => {
          const message: PluginMessage = {
            id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            fromPlugin: pluginId,
            toPlugin,
            type,
            payload,
            timestamp: Date.now(),
          };

          const handlers = this.messageHandlers.get(toPlugin);
          if (handlers) {
            const typeHandlers = handlers.get(type);
            if (typeHandlers) {
              // Type handlers are stored as single handler per type for simplicity
            }
            // Deliver to all handlers for the target plugin
            for (const [msgType, handler] of handlers.entries()) {
              if (msgType === type || msgType === '*') {
                handler(message);
              }
            }
          }
        },
        onMessage: (type: string, handler: (message: PluginMessage) => void): (() => void) => {
          let handlers = this.messageHandlers.get(pluginId);
          if (!handlers) {
            handlers = new Map();
            this.messageHandlers.set(pluginId, handlers);
          }
          handlers.set(type, handler);

          return () => {
            handlers!.delete(type);
          };
        },
      },

      cache: {
        get: (key: string): unknown => {
          checkPermission('cache.read', 'cache.get');
          return cache.get(`plugin:${pluginId}:${key}`);
        },
        set: (key: string, value: unknown, ttlMs?: number): void => {
          checkPermission('cache.write', 'cache.set');
          cache.set(`plugin:${pluginId}:${key}`, value, ttlMs);
        },
      },

      logger: {
        info: (message: string, data?: Record<string, unknown>): void => {
          pluginLogger.info(`[Plugin:${pluginId}] ${message}`, data);
        },
        warn: (message: string, data?: Record<string, unknown>): void => {
          pluginLogger.warn(`[Plugin:${pluginId}] ${message}`, data);
        },
        error: (message: string, error?: Error, data?: Record<string, unknown>): void => {
          pluginLogger.error(`[Plugin:${pluginId}] ${message}`, error, data);
        },
      },

      database: {
        query: async (table: string, where?: Record<string, unknown>, options?: { limit?: number; offset?: number }): Promise<unknown[]> => {
          checkPermission('database.read', `database.query:${table}`);

          // Strict allowlist of readable tables
          const allowedTables = new Set([
            'product', 'category', 'brand', 'order', 'review', 'coupon',
            'tenant', 'plugin', 'tenantPlugin',
          ]);
          if (!allowedTables.has(table)) {
            throw new Error(`Plugin ${pluginId} cannot query table: ${table}`);
          }

          try {
            const model = (db as unknown as Record<string, unknown>)[table];
            if (!model || typeof (model as Record<string, unknown>).findMany !== 'function') {
              throw new Error(`Invalid table: ${table}`);
            }
            const findMany = (model as Record<string, unknown>).findMany as (args: Record<string, unknown>) => Promise<unknown[]>;
            const result = await findMany({
              where: where || {},
              take: options?.limit ?? 50,
              skip: options?.offset ?? 0,
            });
            return result;
          } catch (err) {
            pluginLogger.error(`Database query failed for table ${table}`, err instanceof Error ? err : undefined);
            return [];
          }
        },
      },
    };
  }

  /** Execute a plugin function in a sandbox */
  async executeSandboxed<T>(
    pluginId: string,
    tenantId: string,
    fn: (api: SandboxAPI) => Promise<T> | T
  ): Promise<T> {
    const entry = this.registry.get(pluginId);
    if (!entry) {
      throw new Error(`Plugin ${pluginId} is not registered`);
    }

    if (entry.state !== 'activated') {
      throw new Error(`Plugin ${pluginId} is not activated`);
    }

    const sandbox = this.createSandbox(pluginId, tenantId);

    const { span, context } = observability.tracer.startSpan(
      `plugin.execute:${pluginId}`,
      'plugin-engine',
      { tags: { pluginId, tenantId } }
    );

    try {
      const result = await fn(sandbox);
      observability.tracer.endSpan(span.spanId, 'ok');
      observability.metrics.counter('plugin.executed', 'Plugin executions', { pluginId, status: 'success' });
      return result;
    } catch (error) {
      observability.tracer.endSpan(span.spanId, 'error');
      observability.metrics.counter('plugin.executed', 'Plugin executions', { pluginId, status: 'error' });
      if (error instanceof Error) {
        observability.errorTracker.capture(error, { service: `plugin:${pluginId}`, traceId: context.traceId });
      }
      throw error;
    }
  }

  // ============ PERMISSION SYSTEM ============

  /** Check if a plugin has a specific permission */
  hasPermission(pluginId: string, permission: PermissionName): boolean {
    const entry = this.registry.get(pluginId);
    if (!entry) return false;
    return entry.manifest.permissions.some((p) => p.name === permission && p.granted);
  }

  /** Grant a permission to a plugin */
  grantPermission(pluginId: string, permission: PermissionName): { success: boolean; error?: string } {
    const entry = this.registry.get(pluginId);
    if (!entry) {
      return { success: false, error: `Plugin ${pluginId} is not registered` };
    }

    const perm = entry.manifest.permissions.find((p) => p.name === permission);
    if (!perm) {
      return { success: false, error: `Permission ${permission} is not declared by plugin` };
    }

    perm.granted = true;
    this.logger.info('Permission granted', { pluginId, permission });

    return { success: true };
  }

  /** Revoke a permission from a plugin */
  revokePermission(pluginId: string, permission: PermissionName): { success: boolean; error?: string } {
    const entry = this.registry.get(pluginId);
    if (!entry) {
      return { success: false, error: `Plugin ${pluginId} is not registered` };
    }

    const perm = entry.manifest.permissions.find((p) => p.name === permission);
    if (!perm) {
      return { success: false, error: `Permission ${permission} is not declared by plugin` };
    }

    perm.granted = false;
    this.logger.info('Permission revoked', { pluginId, permission });

    return { success: true };
  }

  /** Get all permissions for a plugin */
  getPermissions(pluginId: string): PluginPermission[] {
    const entry = this.registry.get(pluginId);
    if (!entry) return [];
    return [...entry.manifest.permissions];
  }

  /** Validate that a plugin's required permissions are all granted */
  validatePermissions(pluginId: string): { valid: boolean; missingPermissions: PermissionName[] } {
    const entry = this.registry.get(pluginId);
    if (!entry) return { valid: false, missingPermissions: [] };

    const missing = entry.manifest.permissions
      .filter((p) => p.granted === false)
      .map((p) => p.name);

    return { valid: missing.length === 0, missingPermissions: missing };
  }

  // ============ HOOK SYSTEM ============

  /** Register a hook for a plugin */
  registerHook(pluginId: string, hookName: string, handler: HookHandler, priority = 0): string {
    const id = `hook-${pluginId}-${hookName}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const registration: HookRegistration = {
      id,
      pluginId,
      hookName,
      handler,
      priority,
    };

    const registrations = this.hooks.get(hookName) || [];
    registrations.push(registration);
    registrations.sort((a, b) => b.priority - a.priority); // Higher priority first
    this.hooks.set(hookName, registrations);

    this.logger.info('Hook registered', { pluginId, hookName, registrationId: id });

    return id;
  }

  /** Unregister a specific hook */
  unregisterHook(registrationId: string): void {
    for (const [hookName, registrations] of this.hooks.entries()) {
      const idx = registrations.findIndex((r) => r.id === registrationId);
      if (idx !== -1) {
        registrations.splice(idx, 1);
        this.logger.info('Hook unregistered', { hookName, registrationId });
        break;
      }
    }
  }

  /** Execute pre-hooks for an operation */
  async executePreHooks(hookName: string, context: HookContext): Promise<HookContext> {
    const registrations = this.hooks.get(`pre:${hookName}`) || [];
    let ctx = { ...context };

    for (const reg of registrations) {
      try {
        ctx = await reg.handler(ctx);
        if (ctx.aborted) {
          this.logger.warn('Hook chain aborted', { hookName, registrationId: reg.id, reason: ctx.abortReason });
          break;
        }
      } catch (error) {
        this.logger.error(`Hook execution failed for ${hookName}`, error instanceof Error ? error : undefined, {
          registrationId: reg.id,
          pluginId: reg.pluginId,
        });
      }
    }

    return ctx;
  }

  /** Execute post-hooks for an operation */
  async executePostHooks(hookName: string, context: HookContext): Promise<HookContext> {
    const registrations = this.hooks.get(`post:${hookName}`) || [];
    let ctx = { ...context };

    for (const reg of registrations) {
      try {
        ctx = await reg.handler(ctx);
      } catch (error) {
        this.logger.error(`Post-hook execution failed for ${hookName}`, error instanceof Error ? error : undefined, {
          registrationId: reg.id,
          pluginId: reg.pluginId,
        });
      }
    }

    return ctx;
  }

  /** Get all hook registrations */
  getHookRegistrations(hookName?: string): HookRegistration[] {
    if (hookName) {
      return this.hooks.get(hookName) || [];
    }
    const all: HookRegistration[] = [];
    for (const registrations of this.hooks.values()) {
      all.push(...registrations);
    }
    return all;
  }

  // ============ PLUGIN COMMUNICATION ============

  /** Send a message from one plugin to another */
  sendMessage(fromPluginId: string, toPluginId: string, type: string, payload: Record<string, unknown>): { success: boolean; error?: string } {
    const fromEntry = this.registry.get(fromPluginId);
    const toEntry = this.registry.get(toPluginId);

    if (!fromEntry) {
      return { success: false, error: `Source plugin ${fromPluginId} is not registered` };
    }
    if (!toEntry) {
      return { success: false, error: `Target plugin ${toPluginId} is not registered` };
    }

    if (fromEntry.state !== 'activated') {
      return { success: false, error: `Source plugin ${fromPluginId} is not activated` };
    }
    if (toEntry.state !== 'activated') {
      return { success: false, error: `Target plugin ${toPluginId} is not activated` };
    }

    const message: PluginMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      fromPlugin: fromPluginId,
      toPlugin: toPluginId,
      type,
      payload,
      timestamp: Date.now(),
    };

    // Deliver to target plugin's message handlers
    const handlers = this.messageHandlers.get(toPluginId);
    if (handlers) {
      for (const [msgType, handler] of handlers.entries()) {
        if (msgType === type || msgType === '*') {
          try {
            handler(message);
          } catch (error) {
            this.logger.error('Message handler error', error instanceof Error ? error : undefined, {
              fromPluginId,
              toPluginId,
              type: msgType,
            });
          }
        }
      }
    }

    observability.metrics.counter('plugin.message_sent', 'Plugin messages sent', { fromPluginId, toPluginId, type });

    return { success: true };
  }

  /** Get pending messages for a plugin (no-op in sync impl, returns empty) */
  getPendingMessages(_pluginId: string): PluginMessage[] {
    return [];
  }

  // ============ DEPENDENCY RESOLUTION ============

  /** Resolve plugin dependencies and detect circular dependencies */
  async resolveDependencies(
    pluginId: string,
    tenantId: string
  ): Promise<{
    satisfied: boolean;
    missing: string[];
    circular: string[];
    resolved: string[];
  }> {
    const entry = this.registry.get(pluginId);
    if (!entry) {
      return { satisfied: false, missing: [pluginId], circular: [], resolved: [] };
    }

    const dependencies = entry.manifest.dependencies || [];
    const missing: string[] = [];
    const resolved: string[] = [];
    const visited = new Set<string>();
    const inStack = new Set<string>();
    const circular: string[] = [];

    const resolve = async (currentId: string): Promise<void> => {
      if (inStack.has(currentId)) {
        circular.push(currentId);
        return;
      }
      if (visited.has(currentId)) return;

      visited.add(currentId);
      inStack.add(currentId);

      const currentEntry = this.registry.get(currentId);
      if (!currentEntry) {
        // Check DB
        const dbPlugin = await db.plugin.findUnique({ where: { id: currentId } });
        if (!dbPlugin) {
          missing.push(currentId);
          inStack.delete(currentId);
          return;
        }
      }

      // Check if installed for tenant
      const tenantInstall = await db.tenantPlugin.findUnique({
        where: { tenantId_pluginId: { tenantId, pluginId: currentId } },
      });

      if (tenantInstall) {
        resolved.push(currentId);
      } else {
        // Not installed yet - check if it's a required dep
        const isRequired = dependencies.find((d) => d.pluginId === currentId)?.required;
        if (isRequired) {
          missing.push(currentId);
        }
      }

      const currentDeps = currentEntry?.manifest.dependencies || [];
      for (const dep of currentDeps) {
        await resolve(dep.pluginId);
      }

      inStack.delete(currentId);
    };

    // Resolve each dependency
    for (const dep of dependencies) {
      await resolve(dep.pluginId);
    }

    // Also check version compatibility
    for (const dep of dependencies) {
      const depEntry = this.registry.get(dep.pluginId);
      if (depEntry) {
        const compatible = this.checkVersionCompatibility(depEntry.manifest.version, dep.versionRange);
        if (!compatible && dep.required) {
          missing.push(`${dep.pluginId}@${dep.versionRange} (incompatible: ${depEntry.manifest.version})`);
        }
      }
    }

    return {
      satisfied: missing.length === 0 && circular.length === 0,
      missing,
      circular,
      resolved,
    };
  }

  /** Check if a version satisfies a semver range (simplified) */
  checkVersionCompatibility(version: string, versionRange: string): boolean {
    // Simplified semver check - supports ^, >=, >, <=, <, ~, exact
    const cleanVersion = version.replace(/^v/, '');

    if (versionRange === '*') return true;
    if (versionRange === 'latest') return true;

    // Exact match
    if (!versionRange.match(/^[\^~><=]/)) {
      return cleanVersion === versionRange;
    }

    const versionParts = cleanVersion.split('.').map(Number);
    const rangeMatch = versionRange.match(/^([\^~><=]+)(.+)/);
    if (!rangeMatch) return true;

    const operator = rangeMatch[1];
    const rangeVersion = rangeMatch[2].split('.').map(Number);

    switch (operator) {
      case '^': {
        // Compatible with major version
        return versionParts[0] === rangeVersion[0] && versionParts[1] >= rangeVersion[1];
      }
      case '~': {
        // Compatible with minor version
        return versionParts[0] === rangeVersion[0] && versionParts[1] === rangeVersion[1] && versionParts[2] >= rangeVersion[2];
      }
      case '>=': {
        return this.compareVersions(versionParts, rangeVersion) >= 0;
      }
      case '>': {
        return this.compareVersions(versionParts, rangeVersion) > 0;
      }
      case '<=': {
        return this.compareVersions(versionParts, rangeVersion) <= 0;
      }
      case '<': {
        return this.compareVersions(versionParts, rangeVersion) < 0;
      }
      default:
        return true;
    }
  }

  private compareVersions(a: number[], b: number[]): number {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const aVal = a[i] || 0;
      const bVal = b[i] || 0;
      if (aVal !== bVal) return aVal - bVal;
    }
    return 0;
  }

  /** Detect circular dependencies in the entire registry */
  detectCircularDependencies(): string[][] {
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const inStack = new Set<string>();
    const stack: string[] = [];

    const dfs = (pluginId: string): void => {
      if (inStack.has(pluginId)) {
        const cycleStart = stack.indexOf(pluginId);
        if (cycleStart !== -1) {
          cycles.push(stack.slice(cycleStart).concat(pluginId));
        }
        return;
      }
      if (visited.has(pluginId)) return;

      visited.add(pluginId);
      inStack.add(pluginId);
      stack.push(pluginId);

      const entry = this.registry.get(pluginId);
      if (entry?.manifest.dependencies) {
        for (const dep of entry.manifest.dependencies) {
          dfs(dep.pluginId);
        }
      }

      stack.pop();
      inStack.delete(pluginId);
    };

    for (const pluginId of this.registry.keys()) {
      dfs(pluginId);
    }

    return cycles;
  }

  // ============ MONETIZATION ============

  /** Validate a license key for a paid plugin */
  async validateLicenseKey(
    pluginId: string,
    tenantId: string,
    licenseKey: string
  ): Promise<{ valid: boolean; error?: string; info?: LicenseInfo }> {
    const entry = this.registry.get(pluginId);
    if (!entry) {
      return { valid: false, error: `Plugin ${pluginId} is not registered` };
    }

    if (entry.manifest.monetization.tier === 'free') {
      return { valid: true, info: {
        key: 'free',
        pluginId,
        tenantId,
        valid: true,
        expiresAt: null,
        activatedAt: new Date(),
      } };
    }

    // License key validation logic
    // Format: PKG-{pluginId prefix}-{random}-{checksum}
    const keyPattern = /^PKC-[A-Za-z0-9]+-[A-Za-z0-9]+-[A-Za-z0-9]+$/;
    if (!keyPattern.test(licenseKey)) {
      return { valid: false, error: 'Invalid license key format' };
    }

    // Simple checksum validation (in production, this would call an external license server)
    const parts = licenseKey.split('-');
    const checksum = parts[parts.length - 1];
    const dataToValidate = parts.slice(1, -1).join('');
    const expectedChecksum = this.simpleChecksum(dataToValidate);
    if (checksum !== expectedChecksum) {
      return { valid: false, error: 'Invalid license key checksum' };
    }

    // Check if license is already activated for another tenant
    const existingLicense = await db.tenantPlugin.findFirst({
      where: {
        pluginId,
        status: 'active',
        config: { contains: licenseKey },
      },
    });

    const licenseInfo: LicenseInfo = {
      key: licenseKey,
      pluginId,
      tenantId,
      valid: true,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
      activatedAt: new Date(),
      metadata: existingLicense ? { reactivation: true } : undefined,
    };

    return { valid: true, info: licenseInfo };
  }

  /** Activate a license key for a plugin */
  async activateLicense(
    pluginId: string,
    tenantId: string,
    licenseKey: string
  ): Promise<{ success: boolean; error?: string; licenseInfo?: LicenseInfo }> {
    const validation = await this.validateLicenseKey(pluginId, tenantId, licenseKey);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const entry = this.registry.get(pluginId);
    if (entry) {
      entry.licenseInfo = validation.info;
    }

    // Update DB with license info
    await db.tenantPlugin.updateMany({
      where: { pluginId, tenantId },
      data: {
        config: JSON.stringify({ licenseKey, activatedAt: new Date().toISOString() }),
      },
    });

    this.logger.info('License activated', { pluginId, tenantId });
    observability.metrics.counter('plugin.license_activated', 'Plugin license activations', { pluginId, tenantId });

    return { success: true, licenseInfo: validation.info };
  }

  /** Check if a plugin is within its trial period */
  isTrialActive(pluginId: string): { active: boolean; daysRemaining?: number } {
    const entry = this.registry.get(pluginId);
    if (!entry) return { active: false };

    if (entry.manifest.monetization.tier !== 'freemium' || !entry.manifest.monetization.trialDays) {
      return { active: false };
    }

    if (entry.licenseInfo?.valid) return { active: true, daysRemaining: Infinity };

    if (!entry.installedAt) return { active: false };

    const trialEnd = new Date(
      entry.installedAt.getTime() + entry.manifest.monetization.trialDays * 24 * 60 * 60 * 1000
    );

    const now = new Date();
    if (now > trialEnd) {
      return { active: false, daysRemaining: 0 };
    }

    const daysRemaining = Math.ceil((trialEnd.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
    return { active: true, daysRemaining };
  }

  /** Get monetization info for a plugin */
  getMonetizationInfo(pluginId: string): PluginMonetization | undefined {
    return this.registry.get(pluginId)?.manifest.monetization;
  }

  // ============ VALIDATION ============

  private validateManifest(manifest: PluginManifest): { valid: boolean; error?: string } {
    if (!manifest.id || typeof manifest.id !== 'string') {
      return { valid: false, error: 'Plugin manifest must have a valid id' };
    }
    if (!manifest.name || typeof manifest.name !== 'string') {
      return { valid: false, error: 'Plugin manifest must have a valid name' };
    }
    if (!manifest.version || typeof manifest.version !== 'string') {
      return { valid: false, error: 'Plugin manifest must have a valid version' };
    }
    if (!manifest.monetization || !['free', 'paid', 'freemium'].includes(manifest.monetization.tier)) {
      return { valid: false, error: 'Plugin manifest must have a valid monetization tier' };
    }
    if (manifest.monetization.tier === 'paid' && !manifest.monetization.licenseKeyRequired) {
      return { valid: false, error: 'Paid plugins must require a license key' };
    }

    // Check for self-dependencies
    if (manifest.dependencies) {
      for (const dep of manifest.dependencies) {
        if (dep.pluginId === manifest.id) {
          return { valid: false, error: 'Plugin cannot depend on itself' };
        }
      }
    }

    return { valid: true };
  }

  private simpleChecksum(data: string): string {
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  }

  // ============ ENGINE METRICS ============

  getEngineStats(): {
    registeredPlugins: number;
    activatedPlugins: number;
    installedPlugins: number;
    totalHooks: number;
    totalMessageHandlers: number;
  } {
    let activated = 0;
    let installed = 0;
    for (const entry of this.registry.values()) {
      if (entry.state === 'activated') activated++;
      if (entry.state === 'installed' || entry.state === 'activated') installed++;
    }

    let totalHooks = 0;
    for (const registrations of this.hooks.values()) {
      totalHooks += registrations.length;
    }

    let totalMessageHandlers = 0;
    for (const handlers of this.messageHandlers.values()) {
      totalMessageHandlers += handlers.size;
    }

    return {
      registeredPlugins: this.registry.size,
      activatedPlugins: activated,
      installedPlugins: installed,
      totalHooks,
      totalMessageHandlers,
    };
  }
}

// ============ SINGLETON EXPORT ============

export const pluginEngine = new PluginEngine();

// ============ CONVENIENCE EXPORTS ============

export function registerPlugin(manifest: PluginManifest) {
  return pluginEngine.registerPlugin(manifest);
}

export function unregisterPlugin(pluginId: string) {
  return pluginEngine.unregisterPlugin(pluginId);
}

export function installPlugin(pluginId: string, tenantId: string, options?: { config?: Record<string, unknown>; licenseKey?: string }) {
  return pluginEngine.installPlugin(pluginId, tenantId, options);
}

export function activatePlugin(pluginId: string, tenantId: string) {
  return pluginEngine.activatePlugin(pluginId, tenantId);
}

export function deactivatePlugin(pluginId: string, tenantId: string) {
  return pluginEngine.deactivatePlugin(pluginId, tenantId);
}

export function uninstallPlugin(pluginId: string, tenantId: string) {
  return pluginEngine.uninstallPlugin(pluginId, tenantId);
}

export function executeSandboxed<T>(pluginId: string, tenantId: string, fn: (api: SandboxAPI) => Promise<T> | T) {
  return pluginEngine.executeSandboxed(pluginId, tenantId, fn);
}
