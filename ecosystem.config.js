// ============ PM2 ECOSYSTEM CONFIGURATION ============
// ShopBD eCommerce Platform
// Usage: pm2 start ecosystem.config.js

module.exports = {
  apps: [
    {
      name: 'shopbd',
      script: 'node',
      args: 'server.js',
      cwd: './',

      // Cluster mode for production
      exec_mode: 'cluster',
      instances: 'max',
      // Or set a specific number of instances:
      // instances: 4,

      // Environment
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        HOSTNAME: '0.0.0.0',
        DATABASE_URL: 'file:./db/custom.db',
        NEXTAUTH_URL: 'https://shopbd.com',
        NEXTAUTH_SECRET: 'change-me-in-production',
        NEXT_PUBLIC_SITE_URL: 'https://shopbd.com',
      },

      // Production environment override
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
        HOSTNAME: '0.0.0.0',
        DATABASE_URL: 'postgresql://shopbd:shopbd_secret@localhost:5432/shopbd?schema=public',
        REDIS_URL: 'redis://localhost:6379',
        NEXTAUTH_URL: 'https://shopbd.com',
        NEXTAUTH_SECRET: 'change-me-in-production',
        NEXT_PUBLIC_SITE_URL: 'https://shopbd.com',
      },

      // Log management
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      merge_logs: true,
      log_type: 'json',

      // Log rotation (requires pm2-logrotate)
      // pm2 install pm2-logrotate
      // pm2 set pm2-logrotate:max_size 10M
      // pm2 set pm2-logrotate:retain 7
      // pm2 set pm2-logrotate:compress true

      // Auto restart
      max_memory_restart: '1G',
      min_uptime: '10s',
      max_restarts: 10,
      restart_delay: 4000,
      autorestart: true,
      watch: false,

      // Graceful shutdown
      kill_timeout: 5000,
      listen_timeout: 10000,
      shutdown_with_message: true,

      // Health monitoring
      instance_var: 'NODE_APP_INSTANCE',
    },
  ],

  // Deployment configurations
  deploy: {
    production: {
      user: 'deploy',
      host: 'your-server.com',
      ref: 'origin/main',
      repo: 'git@github.com:your-org/shopbd.git',
      path: '/var/www/shopbd',
      'pre-deploy-local': '',
      'post-deploy':
        'npm install && npm run build && pm2 reload ecosystem.config.js --env production',
      'pre-setup': '',
    },
    staging: {
      user: 'deploy',
      host: 'staging.your-server.com',
      ref: 'origin/develop',
      repo: 'git@github.com:your-org/shopbd.git',
      path: '/var/www/shopbd-staging',
      'post-deploy':
        'npm install && npm run build && pm2 reload ecosystem.config.js --env production',
    },
  },
};
