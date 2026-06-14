import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST() {
  try {
    const results: Record<string, number> = {
      roles: 0,
      permissions: 0,
      rolePermissions: 0,
      users: 0,
      userRoles: 0,
      pages: 0,
      banners: 0,
      sliders: 0,
      sliderItems: 0,
      menus: 0,
      menuItems: 0,
      blocks: 0,
    };

    const passwordHash = crypto.createHash('sha256').update('password123').digest('hex');

    // =====================================================================
    // 1. SEED ROLES (9 default roles)
    // =====================================================================
    const existingRoles = await db.role.count();
    if (existingRoles === 0) {
      const rolesData = [
        {
          name: 'super_admin',
          label: 'Super Admin',
          description: 'Full system access with all permissions. Can manage all settings, users, and data.',
          isSystem: true,
          color: '#ef4444',
          priority: 1,
        },
        {
          name: 'admin',
          label: 'Administrator',
          description: 'Administrative access to most features. Cannot modify system-level security settings.',
          isSystem: true,
          color: '#f97316',
          priority: 2,
        },
        {
          name: 'manager',
          label: 'Manager',
          description: 'Manage products, orders, customers, inventory, CMS and marketing content.',
          isSystem: true,
          color: '#eab308',
          priority: 3,
        },
        {
          name: 'staff',
          label: 'Staff',
          description: 'View and create products, orders, and customers. Limited edit capabilities.',
          isSystem: true,
          color: '#22c55e',
          priority: 4,
        },
        {
          name: 'vendor',
          label: 'Vendor',
          description: 'Manage own products, orders, and view own analytics and reports.',
          isSystem: true,
          color: '#06b6d4',
          priority: 5,
        },
        {
          name: 'customer',
          label: 'Customer',
          description: 'Browse the store, place orders, and manage own account.',
          isSystem: true,
          color: '#8b5cf6',
          priority: 6,
        },
        {
          name: 'support_agent',
          label: 'Support Agent',
          description: 'Handle customer support tickets, view customer and order details.',
          isSystem: true,
          color: '#ec4899',
          priority: 7,
        },
        {
          name: 'finance_manager',
          label: 'Finance Manager',
          description: 'Manage payments, invoices, financial reports and analytics.',
          isSystem: true,
          color: '#14b8a6',
          priority: 8,
        },
        {
          name: 'marketing_manager',
          label: 'Marketing Manager',
          description: 'Manage marketing campaigns, CMS content, blog posts and analytics.',
          isSystem: true,
          color: '#a855f7',
          priority: 9,
        },
      ];

      for (const role of rolesData) {
        await db.role.create({ data: role });
      }
      results.roles = rolesData.length;
    }

    // =====================================================================
    // 2. SEED PERMISSIONS (grouped by category)
    // =====================================================================
    const existingPermissions = await db.permission.count();
    let allPermissionIds: string[] = [];

    if (existingPermissions === 0) {
      const categories: Record<string, string[]> = {
        Dashboard: ['View', 'Manage'],
        Products: ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Export', 'Import', 'Manage'],
        Orders: ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Export', 'Manage'],
        Customers: ['View', 'Create', 'Edit', 'Delete', 'Export', 'Manage'],
        Vendors: ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Export', 'Manage'],
        Inventory: ['View', 'Create', 'Edit', 'Delete', 'Export', 'Import', 'Manage'],
        Marketing: ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Export', 'Manage'],
        Payments: ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Export', 'Manage'],
        Shipping: ['View', 'Create', 'Edit', 'Delete', 'Export', 'Manage'],
        CMS: ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Manage'],
        'AI Tools': ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        Support: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        Security: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        Analytics: ['View', 'Create', 'Edit', 'Export', 'Manage'],
        Blog: ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Manage'],
        Reviews: ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Manage'],
        'SaaS Platform': ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        'Theme Builder': ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        'Analytics Pro': ['View', 'Create', 'Edit', 'Export', 'Manage'],
        'Headless API': ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        'Global Commerce': ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        Marketplace: ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Manage'],
        'Security Pro': ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        Observability: ['View', 'Create', 'Edit', 'Manage'],
        Reports: ['View', 'Create', 'Edit', 'Export', 'Manage'],
        'AI Engine': ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        Search: ['View', 'Create', 'Edit', 'Manage'],
        CRM: ['View', 'Create', 'Edit', 'Delete', 'Export', 'Manage'],
        ERP: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        HRM: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        DMS: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        'Security Center': ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        'Comms Hub': ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        'BI Platform': ['View', 'Create', 'Edit', 'Export', 'Manage'],
        'AI Copilot': ['View', 'Create', 'Edit', 'Manage'],
        Workflows: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        POS: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        Omnichannel: ['View', 'Create', 'Edit', 'Manage'],
        WMS: ['View', 'Create', 'Edit', 'Delete', 'Export', 'Manage'],
        'Supply Chain': ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        'Data Lake': ['View', 'Create', 'Edit', 'Export', 'Manage'],
        'AI Market': ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        Blockchain: ['View', 'Create', 'Edit', 'Manage'],
        DevOps: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        'Platform Market': ['View', 'Create', 'Edit', 'Manage'],
        'Pricing Engine': ['View', 'Create', 'Edit', 'Manage'],
        Onboarding: ['View', 'Create', 'Edit', 'Manage'],
        'Prod Monitor': ['View', 'Create', 'Edit', 'Manage'],
        'Support Ops': ['View', 'Create', 'Edit', 'Manage'],
        'Sales Pipeline': ['View', 'Create', 'Edit', 'Delete', 'Export', 'Manage'],
        Compliance: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        'Global Expansion': ['View', 'Create', 'Edit', 'Manage'],
        Reliability: ['View', 'Create', 'Edit', 'Manage'],
        Finance: ['View', 'Create', 'Edit', 'Delete', 'Export', 'Manage'],
        'Growth Analytics': ['View', 'Create', 'Edit', 'Export', 'Manage'],
        Launch: ['View', 'Create', 'Edit', 'Manage'],
        Settings: ['View', 'Edit', 'Manage'],
        'View Store': ['View'],
        Users: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        Roles: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
        Permissions: ['View', 'Create', 'Edit', 'Delete', 'Manage'],
      };

      const createdPermissions: { id: string; name: string; category: string }[] = [];

      for (const [category, types] of Object.entries(categories)) {
        for (const type of types) {
          const permName = `${category.toLowerCase().replace(/\s+/g, '_')}.${type.toLowerCase()}`;
          const permLabel = `${type} ${category}`;
          const description = `${type} access to ${category}`;
          const perm = await db.permission.create({
            data: { name: permName, label: permLabel, category, description },
          });
          createdPermissions.push({ id: perm.id, name: permName, category });
        }
      }

      results.permissions = createdPermissions.length;
      allPermissionIds = createdPermissions.map((p) => p.id);

      // =====================================================================
      // 3. SEED ROLE PERMISSIONS
      // =====================================================================
      const existingRolePerms = await db.rolePermission.count();
      if (existingRolePerms === 0) {
        const roles = await db.role.findMany();
        const roleMap = new Map(roles.map((r) => [r.name, r.id]));
        const permMap = new Map(createdPermissions.map((p) => [p.name, p.id]));
        const permByCategory = new Map<string, string[]>();

        for (const p of createdPermissions) {
          if (!permByCategory.has(p.category)) permByCategory.set(p.category, []);
          permByCategory.get(p.category)!.push(p.id);
        }

        const getPermIds = (patterns: string[]) => {
          const ids: string[] = [];
          for (const pattern of patterns) {
            for (const [name, id] of permMap.entries()) {
              if (name.startsWith(pattern)) ids.push(id);
            }
          }
          return ids;
        };

        const getCategoryPermIds = (categories: string[]) => {
          const ids: string[] = [];
          for (const cat of categories) {
            const catIds = permByCategory.get(cat);
            if (catIds) ids.push(...catIds);
          }
          return ids;
        };

        // Super Admin: ALL permissions
        const superAdminPerms = allPermissionIds;

        // Admin: Most except some security/system ones
        const adminExcludePatterns = [
          'security_pro.',
          'security_center.',
          'observability.',
          'devops.',
          'compliance.',
          'reliability.',
          'permissions.delete',
          'permissions.manage',
          'roles.delete',
        ];
        const adminPerms = allPermissionIds.filter((_, i) => {
          const name = createdPermissions[i].name;
          return !adminExcludePatterns.some((ex) => name.startsWith(ex) || name === ex);
        });

        // Manager: Products, Orders, Customers, Inventory, CMS, Marketing view/create/edit
        const managerCategories = [
          'Products', 'Orders', 'Customers', 'Inventory', 'CMS', 'Marketing',
          'Dashboard', 'Analytics', 'Reports', 'Blog', 'Reviews',
        ];
        const managerPerms = getCategoryPermIds(managerCategories).filter((pid) => {
          const perm = createdPermissions.find((p) => p.id === pid)!;
          const type = perm.name.split('.').pop()!;
          return ['view', 'create', 'edit'].includes(type);
        });

        // Staff: View + Create for Products, Orders, Customers; limited edit
        const staffCategories = ['Products', 'Orders', 'Customers', 'Dashboard', 'Inventory'];
        const staffPerms = getCategoryPermIds(staffCategories).filter((pid) => {
          const perm = createdPermissions.find((p) => p.id === pid)!;
          const type = perm.name.split('.').pop()!;
          return ['view', 'create'].includes(type) ||
            (type === 'edit' && ['products', 'orders'].includes(perm.name.split('.')[0]));
        });

        // Vendor: Products (own), Orders (own), Analytics (own)
        const vendorPerms = getPermIds([
          'products.view', 'products.create', 'products.edit',
          'orders.view', 'orders.create',
          'analytics.view',
          'inventory.view',
          'dashboard.view',
          'view_store.',
        ]);

        // Customer: View Store, view orders
        const customerPerms = getPermIds([
          'view_store.',
          'orders.view',
          'products.view',
          'reviews.view', 'reviews.create',
          'support.view', 'support.create',
          'search.view',
        ]);

        // Support Agent: Support, Customers view, Orders view
        const supportPerms = getPermIds([
          'support.', 'customers.view', 'orders.view',
          'products.view', 'dashboard.view', 'view_store.',
          'reviews.view',
        ]);

        // Finance Manager: Payments, Orders, Finance, Analytics
        const financePerms = getPermIds([
          'payments.', 'orders.view', 'orders.create', 'orders.edit', 'orders.export',
          'finance.', 'analytics.view', 'analytics.export',
          'reports.view', 'reports.export',
          'dashboard.view',
          'bi_platform.view', 'bi_platform.export',
          'growth_analytics.view', 'growth_analytics.export',
          'invoices.',
        ]);

        // Marketing Manager: Marketing, CMS, Blog, Analytics
        const marketingPerms = getPermIds([
          'marketing.', 'cms.view', 'cms.create', 'cms.edit', 'cms.approve',
          'blog.', 'analytics.view', 'analytics.create', 'analytics.edit', 'analytics.export',
          'dashboard.view',
          'reports.view', 'reports.export',
          'reviews.view', 'reviews.edit', 'reviews.approve',
          'growth_analytics.view', 'growth_analytics.export',
          'search.view', 'search.edit',
          'seo.',
        ]);

        const rolePermMap: Record<string, string[]> = {
          super_admin: superAdminPerms,
          admin: adminPerms,
          manager: managerPerms,
          staff: staffPerms,
          vendor: vendorPerms,
          customer: customerPerms,
          support_agent: supportPerms,
          finance_manager: financePerms,
          marketing_manager: marketingPerms,
        };

        let rpCount = 0;
        for (const [roleName, permIds] of Object.entries(rolePermMap)) {
          const roleId = roleMap.get(roleName);
          if (!roleId) continue;
          for (const permissionId of permIds) {
            await db.rolePermission.create({ data: { roleId, permissionId } });
            rpCount++;
          }
        }
        results.rolePermissions = rpCount;
      }
    } else {
      // Permissions already exist, get IDs for role permission assignment
      const allPerms = await db.permission.findMany();
      allPermissionIds = allPerms.map((p) => p.id);
    }

    // =====================================================================
    // 4. SEED DEMO USERS (25+)
    // =====================================================================
    const existingUsers = await db.user.count();
    if (existingUsers === 0) {
      const usersData = [
        // ===== SUPER ADMINS (2) =====
        {
          email: 'tanvir.ahmed@shopbd.com',
          name: 'Tanvir Ahmed',
          password: passwordHash,
          role: 'super_admin',
          phone: '+8801711000001',
          company: 'ShopBD Inc.',
          jobTitle: 'Chief Technology Officer',
          department: 'Engineering',
          bio: 'Visionary tech leader with 15+ years of experience in enterprise software and eCommerce platforms.',
          address: '12 Gulshan Avenue',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1212',
          lastLoginDevice: 'Desktop - Chrome',
        },
        {
          email: 'nusrat.jahan@shopbd.com',
          name: 'Nusrat Jahan',
          password: passwordHash,
          role: 'super_admin',
          phone: '+8801711000002',
          company: 'ShopBD Inc.',
          jobTitle: 'Chief Executive Officer',
          department: 'Executive',
          bio: 'Seasoned executive leading ShopBD to become the top eCommerce platform in South Asia.',
          address: '45 Banani Road',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1213',
          lastLoginDevice: 'Desktop - Firefox',
        },

        // ===== ADMINS (3) =====
        {
          email: 'rakib.hasan@shopbd.com',
          name: 'Rakib Hasan',
          password: passwordHash,
          role: 'admin',
          phone: '+8801711000003',
          company: 'ShopBD Inc.',
          jobTitle: 'Platform Administrator',
          department: 'Operations',
          bio: 'Experienced platform admin ensuring smooth operations across all ShopBD services.',
          address: '78 Dhanmondi',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1205',
          lastLoginDevice: 'Desktop - Chrome',
        },
        {
          email: 'farzana.alam@shopbd.com',
          name: 'Farzana Alam',
          password: passwordHash,
          role: 'admin',
          phone: '+8801711000004',
          company: 'ShopBD Inc.',
          jobTitle: 'System Administrator',
          department: 'IT Infrastructure',
          bio: 'System admin with expertise in cloud infrastructure and security management.',
          address: '23 Uttara Sector 7',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1230',
          lastLoginDevice: 'Desktop - Edge',
        },
        {
          email: 'imran.khan@shopbd.com',
          name: 'Imran Khan',
          password: passwordHash,
          role: 'admin',
          phone: '+8801711000005',
          company: 'ShopBD Inc.',
          jobTitle: 'Operations Administrator',
          department: 'Operations',
          bio: 'Operations admin specializing in workflow optimization and team management.',
          address: '56 Mirpur DOHS',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1216',
          lastLoginDevice: 'Laptop - Chrome',
        },

        // ===== MANAGERS (5) =====
        {
          email: 'sabrina.chowdhury@shopbd.com',
          name: 'Sabrina Chowdhury',
          password: passwordHash,
          role: 'manager',
          phone: '+8801711000006',
          company: 'ShopBD Inc.',
          jobTitle: 'Product Manager',
          department: 'Product',
          bio: 'Product manager with a keen eye for market trends and customer needs.',
          address: '34 Bashundhara R/A',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1229',
          lastLoginDevice: 'Laptop - Safari',
        },
        {
          email: 'arif.rahman@shopbd.com',
          name: 'Arif Rahman',
          password: passwordHash,
          role: 'manager',
          phone: '+8801711000007',
          company: 'ShopBD Inc.',
          jobTitle: 'Order Operations Manager',
          department: 'Operations',
          bio: 'Operations manager ensuring timely order fulfillment and customer satisfaction.',
          address: '89 Mohammadpur',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1207',
          lastLoginDevice: 'Desktop - Chrome',
        },
        {
          email: 'moumita.sen@shopbd.com',
          name: 'Moumita Sen',
          password: passwordHash,
          role: 'manager',
          phone: '+8801711000008',
          company: 'ShopBD Inc.',
          jobTitle: 'Inventory Manager',
          department: 'Supply Chain',
          bio: 'Inventory specialist with expertise in warehouse management and demand forecasting.',
          address: '12 Chittagong Road',
          city: 'Chittagong',
          state: 'Chittagong',
          country: 'Bangladesh',
          zipCode: '4000',
          lastLoginDevice: 'Desktop - Firefox',
        },
        {
          email: 'kamal.hossain@shopbd.com',
          name: 'Kamal Hossain',
          password: passwordHash,
          role: 'manager',
          phone: '+8801711000009',
          company: 'ShopBD Inc.',
          jobTitle: 'Marketing Manager',
          department: 'Marketing',
          bio: 'Creative marketing manager driving brand awareness and customer engagement.',
          address: '67 Sylhet Sadar',
          city: 'Sylhet',
          state: 'Sylhet',
          country: 'Bangladesh',
          zipCode: '3100',
          lastLoginDevice: 'Laptop - Chrome',
        },
        {
          email: 'nadia.islam@shopbd.com',
          name: 'Nadia Islam',
          password: passwordHash,
          role: 'manager',
          phone: '+8801711000010',
          company: 'ShopBD Inc.',
          jobTitle: 'Customer Success Manager',
          department: 'Customer Success',
          bio: 'Customer success manager dedicated to building long-term relationships and loyalty.',
          address: '23 Rajshahi City',
          city: 'Rajshahi',
          state: 'Rajshahi',
          country: 'Bangladesh',
          zipCode: '6000',
          lastLoginDevice: 'Mobile - iOS Safari',
        },

        // ===== STAFF (5) =====
        {
          email: 'shahid.miah@shopbd.com',
          name: 'Shahid Miah',
          password: passwordHash,
          role: 'staff',
          phone: '+8801711000011',
          company: 'ShopBD Inc.',
          jobTitle: 'Order Processor',
          department: 'Operations',
          bio: 'Dedicated order processing staff ensuring accuracy and speed.',
          address: '45 Khulna Sadar',
          city: 'Khulna',
          state: 'Khulna',
          country: 'Bangladesh',
          zipCode: '9100',
          lastLoginDevice: 'Desktop - Chrome',
        },
        {
          email: 'rumana.akter@shopbd.com',
          name: 'Rumana Akter',
          password: passwordHash,
          role: 'staff',
          phone: '+8801711000012',
          company: 'ShopBD Inc.',
          jobTitle: 'Customer Support Staff',
          department: 'Support',
          bio: 'Friendly support staff helping customers with their queries and concerns.',
          address: '78 Barishal City',
          city: 'Barishal',
          state: 'Barishal',
          country: 'Bangladesh',
          zipCode: '8200',
          lastLoginDevice: 'Laptop - Chrome',
        },
        {
          email: 'sohel.rana@shopbd.com',
          name: 'Sohel Rana',
          password: passwordHash,
          role: 'staff',
          phone: '+8801711000013',
          company: 'ShopBD Inc.',
          jobTitle: 'Catalog Staff',
          department: 'Product',
          bio: 'Catalog management specialist ensuring product data quality and completeness.',
          address: '12 Comilla Cantonment',
          city: 'Comilla',
          state: 'Chittagong',
          country: 'Bangladesh',
          zipCode: '3500',
          lastLoginDevice: 'Desktop - Edge',
        },
        {
          email: 'tania.begum@shopbd.com',
          name: 'Tania Begum',
          password: passwordHash,
          role: 'staff',
          phone: '+8801711000014',
          company: 'ShopBD Inc.',
          jobTitle: 'Data Entry Staff',
          department: 'Product',
          bio: 'Detail-oriented data entry specialist maintaining product and inventory records.',
          address: '56 Gazipur',
          city: 'Gazipur',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1700',
          lastLoginDevice: 'Desktop - Chrome',
        },
        {
          email: 'masud.parvez@shopbd.com',
          name: 'Masud Parvez',
          password: passwordHash,
          role: 'staff',
          phone: '+8801711000015',
          company: 'ShopBD Inc.',
          jobTitle: 'Warehouse Staff',
          department: 'Supply Chain',
          bio: 'Warehouse operations staff managing stock intake and dispatch.',
          address: '89 Narayanganj',
          city: 'Narayanganj',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1400',
          lastLoginDevice: 'Tablet - Chrome',
        },

        // ===== VENDORS (5) =====
        {
          email: 'rahim.traders@gmail.com',
          name: 'Abdul Rahim',
          password: passwordHash,
          role: 'vendor',
          phone: '+8801711000016',
          company: 'Rahim Electronics',
          jobTitle: 'Owner',
          department: 'Sales',
          bio: 'Electronics retailer with 10 years of experience selling gadgets and accessories.',
          address: '34 Elephant Road',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1205',
          lastLoginDevice: 'Desktop - Chrome',
        },
        {
          email: 'fatima.fashion@gmail.com',
          name: 'Fatima Begum',
          password: passwordHash,
          role: 'vendor',
          phone: '+8801711000017',
          company: 'Fatima Fashion House',
          jobTitle: 'Managing Director',
          department: 'Sales',
          bio: 'Fashion entrepreneur specializing in traditional and contemporary Bangladeshi clothing.',
          address: '12 New Market',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1205',
          lastLoginDevice: 'Laptop - Chrome',
        },
        {
          email: 'karim.organics@gmail.com',
          name: 'Karim Uddin',
          password: passwordHash,
          role: 'vendor',
          phone: '+8801711000018',
          company: 'Karim Organics',
          jobTitle: 'Founder',
          department: 'Sales',
          bio: 'Organic food and wellness products vendor committed to sustainable sourcing.',
          address: '56 Bogura Town',
          city: 'Bogura',
          state: 'Rajshahi',
          country: 'Bangladesh',
          zipCode: '5800',
          lastLoginDevice: 'Mobile - Android Chrome',
        },
        {
          email: 'zenith.sports@gmail.com',
          name: 'Sakib Ahmed',
          password: passwordHash,
          role: 'vendor',
          phone: '+8801711000019',
          company: 'Zenith Sports Gear',
          jobTitle: 'CEO',
          department: 'Sales',
          bio: 'Sports equipment supplier serving athletes and fitness enthusiasts across Bangladesh.',
          address: '78 Chittagong Commercial Area',
          city: 'Chittagong',
          state: 'Chittagong',
          country: 'Bangladesh',
          zipCode: '4000',
          lastLoginDevice: 'Desktop - Safari',
        },
        {
          email: 'green.home@gmail.com',
          name: 'Salma Khatun',
          password: passwordHash,
          role: 'vendor',
          phone: '+8801711000020',
          company: 'Green Home Decor',
          jobTitle: 'Proprietor',
          department: 'Sales',
          bio: 'Home decor and furniture vendor offering handcrafted Bangladeshi artisan products.',
          address: '23 Jessore Road',
          city: 'Jessore',
          state: 'Khulna',
          country: 'Bangladesh',
          zipCode: '7400',
          lastLoginDevice: 'Laptop - Firefox',
        },

        // ===== CUSTOMERS (5) =====
        {
          email: 'jamil.hassan@yahoo.com',
          name: 'Jamil Hasan',
          password: passwordHash,
          role: 'customer',
          phone: '+8801711000021',
          company: 'BRAC',
          jobTitle: 'Software Engineer',
          department: 'IT',
          bio: 'Tech enthusiast and frequent online shopper who loves gadgets.',
          address: '45 Banasree',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1219',
          lastLoginDevice: 'Mobile - Android Chrome',
        },
        {
          email: 'aisha.khan@gmail.com',
          name: 'Aisha Khan',
          password: passwordHash,
          role: 'customer',
          phone: '+8801711000022',
          company: 'Grameenphone',
          jobTitle: 'HR Specialist',
          department: 'Human Resources',
          bio: 'Fashion-forward shopper who loves discovering new brands on ShopBD.',
          address: '67 Lalmatia',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1207',
          lastLoginDevice: 'Mobile - iOS Safari',
        },
        {
          email: 'pritom.das@outlook.com',
          name: 'Pritom Das',
          password: passwordHash,
          role: 'customer',
          phone: '+8801711000023',
          company: 'Robi Axiata',
          jobTitle: 'Marketing Executive',
          department: 'Marketing',
          bio: 'Value-conscious buyer who always looks for the best deals.',
          address: '12 Zigatola',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1209',
          lastLoginDevice: 'Desktop - Chrome',
        },
        {
          email: 'nargis.akhter@gmail.com',
          name: 'Nargis Akhter',
          password: passwordHash,
          role: 'customer',
          phone: '+8801711000024',
          company: 'Bangladesh Bank',
          jobTitle: 'Assistant Director',
          department: 'Finance',
          bio: 'Home maker who shops for family essentials and loves organic products.',
          address: '34 Motijheel',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1000',
          lastLoginDevice: 'Mobile - Android Chrome',
        },
        {
          email: 'sajid.mahmud@hotmail.com',
          name: 'Sajid Mahmud',
          password: passwordHash,
          role: 'customer',
          phone: '+8801711000025',
          company: 'bKash',
          jobTitle: 'Product Designer',
          department: 'Design',
          bio: 'Design-conscious shopper with a passion for quality home decor and tech gadgets.',
          address: '89 Wari',
          city: 'Dhaka',
          state: 'Dhaka',
          country: 'Bangladesh',
          zipCode: '1203',
          lastLoginDevice: 'Laptop - Safari',
        },
      ];

      const createdUsers = [];
      for (const userData of usersData) {
        const user = await db.user.create({ data: userData });
        createdUsers.push(user);
      }
      results.users = createdUsers.length;

      // =====================================================================
      // 4b. SEED USER ROLES
      // =====================================================================
      const existingUserRoles = await db.userRole.count();
      if (existingUserRoles === 0) {
        const roles = await db.role.findMany();
        const roleMap = new Map(roles.map((r) => [r.name, r.id]));

        let urCount = 0;
        for (const user of createdUsers) {
          const roleId = roleMap.get(user.role);
          if (roleId) {
            await db.userRole.create({ data: { userId: user.id, roleId } });
            urCount++;
          }
        }
        results.userRoles = urCount;
      }
    }

    // =====================================================================
    // 5. SEED CMS PAGES (7 entries)
    // =====================================================================
    const existingPages = await db.cmsPage.count();
    if (existingPages === 0) {
      const pagesData = [
        {
          title: 'About Us',
          slug: 'about-us',
          content: `<div class="cms-page about-us">
  <h1>About ShopBD</h1>
  <p class="lead">Welcome to ShopBD — Bangladesh's premier eCommerce marketplace connecting millions of buyers with trusted sellers across the country.</p>
  
  <h2>Our Mission</h2>
  <p>To revolutionize online shopping in Bangladesh by providing a seamless, secure, and delightful experience for every customer. We believe that everyone deserves access to quality products at fair prices, delivered right to their doorstep.</p>
  
  <h2>Our Story</h2>
  <p>Founded in 2020, ShopBD started with a simple idea: make quality products accessible to everyone in Bangladesh. From our humble beginnings in a small Dhaka office, we've grown to serve customers in all 64 districts, partnering with over 10,000 verified sellers.</p>
  <p>Today, ShopBD processes millions of transactions annually and has become the most trusted online marketplace in the country. Our journey has been fueled by a commitment to innovation, customer satisfaction, and empowering local businesses.</p>
  
  <h2>What Sets Us Apart</h2>
  <ul>
    <li><strong>Verified Sellers:</strong> Every vendor goes through a rigorous verification process ensuring quality and authenticity.</li>
    <li><strong>Secure Payments:</strong> Multiple payment options including bKash, Nagad, SSLCommerz, and all major credit cards.</li>
    <li><strong>Fast Delivery:</strong> Partner with leading couriers for swift delivery nationwide — from Dhaka to Bandarban.</li>
    <li><strong>24/7 Support:</strong> Our dedicated customer support team is always here to help, in Bangla and English.</li>
    <li><strong>Easy Returns:</strong> Hassle-free return policy within 7 days for most products.</li>
    <li><strong>Buyer Protection:</strong> Your money is safe with our escrow system until you confirm receipt.</li>
  </ul>
  
  <h2>Our Team</h2>
  <p>Our 500+ team members work tirelessly across technology, operations, logistics, and customer service to deliver the best experience. We're proud to be a Bangladeshi company building for Bangladesh.</p>
  
  <h2>Our Impact</h2>
  <p>ShopBD has empowered over 10,000 small businesses to reach customers nationwide. We've created thousands of direct and indirect jobs, and our seller partners have seen an average 40% increase in revenue since joining our platform.</p>
</div>`,
          template: 'default',
          metaTitle: 'About ShopBD - Bangladesh Premier eCommerce Platform',
          metaDescription: 'Learn about ShopBD, Bangladesh leading online marketplace connecting millions of buyers with trusted sellers across the country.',
          isActive: true,
          showInMenu: true,
          sortOrder: 1,
        },
        {
          title: 'Contact Us',
          slug: 'contact-us',
          content: `<div class="cms-page contact-us">
  <h1>Contact Us</h1>
  <p class="lead">We'd love to hear from you. Get in touch with our team through any of the channels below.</p>
  
  <h2>Customer Support</h2>
  <div class="contact-info">
    <div class="contact-item">
      <h3>📞 Phone</h3>
      <p>Hotline: +880 1711-SHOPBD (746723)</p>
      <p>Available 24/7 for your convenience</p>
    </div>
    <div class="contact-item">
      <h3>📧 Email</h3>
      <p>General: support@shopbd.com</p>
      <p>Seller Support: sellers@shopbd.com</p>
      <p>Partnerships: partners@shopbd.com</p>
    </div>
    <div class="contact-item">
      <h3>💬 Live Chat</h3>
      <p>Available on our website and mobile app</p>
      <p>Response time: Under 2 minutes</p>
    </div>
  </div>
  
  <h2>Office Address</h2>
  <address>
    <strong>ShopBD Inc.</strong><br>
    Level 12, ABC Tower<br>
    12 Gulshan Avenue<br>
    Dhaka 1212, Bangladesh<br>
    GPS: 23.7937° N, 90.4066° E
  </address>
  
  <h2>Business Hours</h2>
  <table class="business-hours">
    <tr><td>Sunday - Thursday</td><td>9:00 AM - 6:00 PM (BST)</td></tr>
    <tr><td>Friday</td><td>2:00 PM - 6:00 PM (BST)</td></tr>
    <tr><td>Saturday</td><td>10:00 AM - 4:00 PM (BST)</td></tr>
  </table>
  
  <h2>Regional Offices</h2>
  <ul>
    <li><strong>Chittagong:</strong> 34 Agrabad Commercial Area, Chittagong 4000</li>
    <li><strong>Sylhet:</strong> 12 Zindabazar Road, Sylhet 3100</li>
    <li><strong>Rajshahi:</strong> 56 Sahebbazar Road, Rajshahi 6000</li>
  </ul>
</div>`,
          template: 'default',
          metaTitle: 'Contact ShopBD - Get in Touch With Us',
          metaDescription: 'Contact ShopBD customer support via phone, email, or live chat. Find our office addresses and business hours.',
          isActive: true,
          showInMenu: true,
          sortOrder: 2,
        },
        {
          title: 'Terms & Conditions',
          slug: 'terms-and-conditions',
          content: `<div class="cms-page terms">
  <h1>Terms &amp; Conditions</h1>
  <p class="text-muted">Last updated: January 1, 2025</p>
  
  <h2>1. Acceptance of Terms</h2>
  <p>By accessing and using ShopBD ("the Platform"), you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use our services.</p>
  
  <h2>2. User Accounts</h2>
  <p>Users must provide accurate and complete information when creating an account. You are responsible for maintaining the confidentiality of your account credentials. ShopBD reserves the right to suspend accounts that violate these terms.</p>
  
  <h2>3. Buying on ShopBD</h2>
  <p>When you place an order on ShopBD, you are making an offer to purchase the product. All orders are subject to availability and confirmation. Prices are listed in Bangladeshi Taka (BDT) and include applicable taxes unless stated otherwise.</p>
  
  <h2>4. Selling on ShopBD</h2>
  <p>Sellers must comply with our Seller Agreement and provide accurate product descriptions, images, and pricing. Sellers are responsible for product quality, authenticity, and timely shipping. ShopBD reserves the right to remove listings and suspend seller accounts for policy violations.</p>
  
  <h2>5. Payments</h2>
  <p>ShopBD supports multiple payment methods including bKash, Nagad, credit/debit cards (Visa, Mastercard), bank transfers, and cash on delivery. All online payments are processed through secure, PCI-compliant payment gateways.</p>
  
  <h2>6. Shipping &amp; Delivery</h2>
  <p>Delivery timelines vary based on location and product availability. ShopBD partners with licensed courier services for all deliveries. Risk of loss transfers to the buyer upon delivery confirmation.</p>
  
  <h2>7. Returns &amp; Refunds</h2>
  <p>Most products are eligible for return within 7 days of delivery. Products must be unused and in original packaging. Refunds are processed within 5-7 business days to the original payment method.</p>
  
  <h2>8. Intellectual Property</h2>
  <p>All content on ShopBD, including text, graphics, logos, and software, is the property of ShopBD Inc. or its content suppliers and is protected by copyright laws.</p>
  
  <h2>9. Limitation of Liability</h2>
  <p>ShopBD shall not be liable for any indirect, incidental, or consequential damages arising from the use of our platform or services.</p>
  
  <h2>10. Governing Law</h2>
  <p>These terms are governed by the laws of the People's Republic of Bangladesh. Any disputes shall be resolved in the courts of Dhaka, Bangladesh.</p>
</div>`,
          template: 'default',
          metaTitle: 'Terms & Conditions - ShopBD',
          metaDescription: 'Read ShopBD terms and conditions governing the use of our eCommerce platform and services.',
          isActive: true,
          showInMenu: true,
          sortOrder: 3,
        },
        {
          title: 'Privacy Policy',
          slug: 'privacy-policy',
          content: `<div class="cms-page privacy">
  <h1>Privacy Policy</h1>
  <p class="text-muted">Last updated: January 1, 2025</p>
  
  <h2>1. Information We Collect</h2>
  <p>ShopBD collects the following types of information:</p>
  <ul>
    <li><strong>Personal Information:</strong> Name, email, phone number, shipping address, billing address</li>
    <li><strong>Payment Information:</strong> Payment method details (processed securely by our payment partners)</li>
    <li><strong>Usage Data:</strong> Browsing patterns, search queries, pages visited, time spent on site</li>
    <li><strong>Device Information:</strong> Browser type, operating system, IP address, device identifiers</li>
    <li><strong>Location Data:</strong> Approximate location based on IP address (with your consent)</li>
  </ul>
  
  <h2>2. How We Use Your Information</h2>
  <p>We use your information to:</p>
  <ul>
    <li>Process and fulfill your orders</li>
    <li>Improve our platform and personalize your experience</li>
    <li>Communicate about orders, promotions, and account updates</li>
    <li>Prevent fraud and enhance security</li>
    <li>Comply with legal obligations</li>
  </ul>
  
  <h2>3. Data Protection</h2>
  <p>We implement industry-standard security measures including SSL encryption, secure data centers, and regular security audits to protect your personal information from unauthorized access, disclosure, or misuse.</p>
  
  <h2>4. Third-Party Sharing</h2>
  <p>We do not sell your personal information. We may share data with trusted partners for order fulfillment, payment processing, and analytics — only as necessary to provide our services.</p>
  
  <h2>5. Cookies</h2>
  <p>ShopBD uses cookies and similar technologies to enhance your browsing experience, analyze traffic, and personalize content. You can manage cookie preferences through your browser settings.</p>
  
  <h2>6. Your Rights</h2>
  <p>You have the right to access, correct, or delete your personal data. You may also opt out of marketing communications at any time. To exercise these rights, contact us at privacy@shopbd.com.</p>
  
  <h2>7. Data Retention</h2>
  <p>We retain your personal data for as long as necessary to fulfill the purposes outlined in this policy, unless a longer retention period is required by law.</p>
  
  <h2>8. Children's Privacy</h2>
  <p>ShopBD is not intended for use by children under 13. We do not knowingly collect personal information from children under 13 years of age.</p>
  
  <h2>9. Changes to This Policy</h2>
  <p>We may update this privacy policy periodically. We will notify you of significant changes via email or a prominent notice on our platform.</p>
</div>`,
          template: 'default',
          metaTitle: 'Privacy Policy - ShopBD',
          metaDescription: 'Learn how ShopBD collects, uses, and protects your personal information and data privacy.',
          isActive: true,
          showInMenu: true,
          sortOrder: 4,
        },
        {
          title: 'FAQ',
          slug: 'faq',
          content: `<div class="cms-page faq">
  <h1>Frequently Asked Questions</h1>
  
  <h2>Ordering & Payment</h2>
  <div class="faq-item">
    <h3>How do I place an order?</h3>
    <p>Browse products, add items to your cart, proceed to checkout, select your shipping address and payment method, then confirm your order. You'll receive an email confirmation with order details.</p>
  </div>
  <div class="faq-item">
    <h3>What payment methods are accepted?</h3>
    <p>We accept bKash, Nagad, SSLCommerz, Visa, Mastercard, American Express, bank transfers, and cash on delivery (COD) for eligible orders.</p>
  </div>
  <div class="faq-item">
    <h3>Is COD available for all orders?</h3>
    <p>COD is available for orders under BDT 50,000 in select areas. Some products may not be eligible for COD due to their nature or value.</p>
  </div>
  
  <h2>Shipping & Delivery</h2>
  <div class="faq-item">
    <h3>How long does delivery take?</h3>
    <p>Delivery within Dhaka typically takes 1-2 business days. Outside Dhaka, delivery takes 3-5 business days. Remote areas may take up to 7 business days.</p>
  </div>
  <div class="faq-item">
    <h3>Can I track my order?</h3>
    <p>Yes! Once your order is shipped, you'll receive a tracking number via SMS and email. You can also track your order in your ShopBD account dashboard.</p>
  </div>
  <div class="faq-item">
    <h3>What are the shipping costs?</h3>
    <p>Shipping costs vary by product, weight, and destination. Orders over BDT 1,000 qualify for free shipping within Dhaka. Check the product page for specific shipping rates.</p>
  </div>
  
  <h2>Returns & Refunds</h2>
  <div class="faq-item">
    <h3>What is the return policy?</h3>
    <p>Most items can be returned within 7 days of delivery if unused and in original packaging. Some categories like perishables, personal care items, and customized products are non-returnable.</p>
  </div>
  <div class="faq-item">
    <h3>How do I initiate a return?</h3>
    <p>Go to My Orders → Select the order → Click "Return" → Choose a reason → Our team will arrange pickup within 48 hours.</p>
  </div>
  <div class="faq-item">
    <h3>How long do refunds take?</h3>
    <p>Refunds are processed within 5-7 business days after we receive the returned item. The refund will be credited to your original payment method.</p>
  </div>
  
  <h2>Account & Security</h2>
  <div class="faq-item">
    <h3>How do I reset my password?</h3>
    <p>Click "Forgot Password" on the login page, enter your email, and follow the instructions in the reset email. If you don't receive the email, check your spam folder or contact support.</p>
  </div>
  <div class="faq-item">
    <h3>Is my data safe on ShopBD?</h3>
    <p>Absolutely. We use SSL encryption, PCI-compliant payment processing, and regular security audits to protect your data. We never share your personal information with third parties for marketing purposes.</p>
  </div>
</div>`,
          template: 'default',
          metaTitle: 'FAQ - ShopBD Frequently Asked Questions',
          metaDescription: 'Find answers to common questions about ordering, shipping, returns, payments, and more on ShopBD.',
          isActive: true,
          showInMenu: true,
          sortOrder: 5,
        },
        {
          title: 'Shipping Policy',
          slug: 'shipping-policy',
          content: `<div class="cms-page shipping-policy">
  <h1>Shipping Policy</h1>
  
  <h2>Delivery Areas</h2>
  <p>ShopBD delivers across all 64 districts of Bangladesh. We partner with leading courier services including eCourier, RedX, Steadfast, and Sundarban to ensure reliable delivery nationwide.</p>
  
  <h2>Delivery Timelines</h2>
  <table class="shipping-table">
    <thead>
      <tr><th>Location</th><th>Standard Delivery</th><th>Express Delivery</th></tr>
    </thead>
    <tbody>
      <tr><td>Inside Dhaka</td><td>1-2 business days</td><td>Same day / Next day</td></tr>
      <tr><td>Chittagong, Sylhet, Rajshahi</td><td>2-3 business days</td><td>1-2 business days</td></tr>
      <tr><td>Other Divisional Cities</td><td>3-4 business days</td><td>2-3 business days</td></tr>
      <tr><td>District Towns</td><td>3-5 business days</td><td>2-4 business days</td></tr>
      <tr><td>Remote Areas</td><td>5-7 business days</td><td>3-5 business days</td></tr>
    </tbody>
  </table>
  
  <h2>Shipping Rates</h2>
  <ul>
    <li><strong>Inside Dhaka:</strong> BDT 60 (Free for orders over BDT 1,000)</li>
    <li><strong>Outside Dhaka:</strong> BDT 120 (Free for orders over BDT 2,000)</li>
    <li><strong>Express Delivery:</strong> Additional BDT 100</li>
    <li><strong>Heavy Items (over 5kg):</strong> BDT 30 per additional kg</li>
  </ul>
  
  <h2>Order Tracking</h2>
  <p>All shipments include tracking. You'll receive tracking information via SMS and email when your order is dispatched. Track your order anytime from your ShopBD account or using the courier's website.</p>
  
  <h2>Delivery Issues</h2>
  <p>If you experience any delivery issues including delayed shipments, damaged packages, or wrong items, please contact our support team within 48 hours of delivery. We'll resolve the issue promptly.</p>
</div>`,
          template: 'default',
          metaTitle: 'Shipping Policy - ShopBD Delivery Information',
          metaDescription: 'Learn about ShopBD shipping rates, delivery timelines, and tracking options across Bangladesh.',
          isActive: true,
          showInMenu: false,
          sortOrder: 6,
        },
        {
          title: 'Return Policy',
          slug: 'return-policy',
          content: `<div class="cms-page return-policy">
  <h1>Return Policy</h1>
  
  <h2>General Return Policy</h2>
  <p>At ShopBD, we want you to be completely satisfied with your purchase. If you're not happy with your order, you can return most items within <strong>7 days</strong> of delivery.</p>
  
  <h2>Eligible Items</h2>
  <p>Items are eligible for return if they meet the following conditions:</p>
  <ul>
    <li>The item is unused, unwashed, and in its original condition</li>
    <li>All tags and labels are attached</li>
    <li>Original packaging is intact</li>
    <li>The return request is made within 7 days of delivery</li>
  </ul>
  
  <h2>Non-Returnable Items</h2>
  <ul>
    <li>Perishable goods (food, flowers, etc.)</li>
    <li>Personal care and hygiene products</li>
    <li>Customized or personalized items</li>
    <li>Digital products and gift cards</li>
    <li>Items marked as "Non-Returnable" on the product page</li>
    <li>Intimate apparel and swimwear</li>
  </ul>
  
  <h2>How to Return</h2>
  <ol>
    <li>Log into your ShopBD account</li>
    <li>Go to "My Orders" and select the order</li>
    <li>Click "Return Item" and select a reason</li>
    <li>Choose your preferred return method (pickup or drop-off)</li>
    <li>Pack the item securely in its original packaging</li>
    <li>Our courier will pick up the item or you can drop it at a designated location</li>
  </ol>
  
  <h2>Refund Process</h2>
  <p>Once we receive and inspect your returned item:</p>
  <ul>
    <li>We'll notify you of the approval or rejection of your return</li>
    <li>Approved refunds are processed within 5-7 business days</li>
    <li>Refunds are credited to your original payment method</li>
    <li>For COD orders, refunds are sent via bKash or bank transfer</li>
  </ul>
  
  <h2>Damaged or Wrong Items</h2>
  <p>If you receive a damaged or incorrect item, contact us within <strong>48 hours</strong> of delivery. We'll arrange a free return pickup and expedited replacement or refund.</p>
</div>`,
          template: 'default',
          metaTitle: 'Return Policy - ShopBD Returns & Refunds',
          metaDescription: 'Understand ShopBD return policy, eligible items, refund process, and how to initiate a return.',
          isActive: true,
          showInMenu: false,
          sortOrder: 7,
        },
      ];

      for (const page of pagesData) {
        await db.cmsPage.create({ data: page });
      }
      results.pages = pagesData.length;
    }

    // =====================================================================
    // 6. SEED CMS BANNERS (6 entries)
    // =====================================================================
    const existingBanners = await db.banner.count();
    if (existingBanners === 0) {
      const bannersData = [
        {
          title: 'Summer Sale 2025 - Up to 70% Off',
          image: 'https://picsum.photos/seed/banner-summer/1200/400',
          link: '/deals/summer-sale',
          altText: 'Summer Sale 2025 - Up to 70% Off on Electronics, Fashion, and More',
          position: 'home_top',
          startDate: new Date('2025-03-01'),
          endDate: new Date('2025-06-30'),
          isActive: true,
          sortOrder: 1,
          target: '_self',
        },
        {
          title: 'Free Shipping on Orders Over ৳1,000',
          image: 'https://picsum.photos/seed/banner-shipping/1200/400',
          link: '/shipping-info',
          altText: 'Free shipping across Bangladesh on orders over 1000 Taka',
          position: 'home_bottom',
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-12-31'),
          isActive: true,
          sortOrder: 1,
          target: '_self',
        },
        {
          title: 'New Arrivals - Fresh Collection',
          image: 'https://picsum.photos/seed/banner-newarrivals/400/600',
          link: '/new-arrivals',
          altText: 'Check out our latest arrivals in fashion and accessories',
          position: 'sidebar',
          startDate: null,
          endDate: null,
          isActive: true,
          sortOrder: 1,
          target: '_self',
        },
        {
          title: 'Electronics Week - Best Deals',
          image: 'https://picsum.photos/seed/banner-electronics/1200/300',
          link: '/category/electronics',
          altText: 'Electronics Week special deals on smartphones, laptops, and gadgets',
          position: 'category_top',
          startDate: new Date('2025-02-01'),
          endDate: new Date('2025-02-28'),
          isActive: true,
          sortOrder: 1,
          target: '_self',
        },
        {
          title: 'Buy 2 Get 1 Free - Fashion',
          image: 'https://picsum.photos/seed/banner-fashion/800/400',
          link: '/category/fashion',
          altText: 'Buy 2 Get 1 Free on selected fashion items',
          position: 'product_page',
          startDate: new Date('2025-01-15'),
          endDate: new Date('2025-03-15'),
          isActive: true,
          sortOrder: 1,
          target: '_self',
        },
        {
          title: 'Ramadan Special - Home & Kitchen',
          image: 'https://picsum.photos/seed/banner-ramadan/1200/400',
          link: '/deals/ramadan',
          altText: 'Ramadan Special offers on home and kitchen essentials',
          position: 'home_top',
          startDate: new Date('2025-02-28'),
          endDate: new Date('2025-04-01'),
          isActive: true,
          sortOrder: 2,
          target: '_self',
        },
      ];

      for (const banner of bannersData) {
        await db.banner.create({ data: banner });
      }
      results.banners = bannersData.length;
    }

    // =====================================================================
    // 7. SEED CMS SLIDERS (5 entries with SliderItems)
    // =====================================================================
    const existingSliders = await db.slider.count();
    if (existingSliders === 0) {
      // Main Hero Slider
      const heroSlider = await db.slider.create({
        data: {
          name: 'Main Hero Slider',
          position: 'home_hero',
          isActive: true,
          autoPlay: true,
          interval: 5000,
        },
      });
      const heroItems = [
        {
          sliderId: heroSlider.id,
          image: 'https://picsum.photos/seed/hero-1/1920/800',
          title: 'ShopBD Mega Sale 2025',
          subtitle: 'Up to 70% off on thousands of products',
          link: '/deals/mega-sale',
          altText: 'Mega Sale Banner',
          sortOrder: 0,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: heroSlider.id,
          image: 'https://picsum.photos/seed/hero-2/1920/800',
          title: 'New Season Collection',
          subtitle: 'Explore the latest trends in fashion and lifestyle',
          link: '/new-arrivals',
          altText: 'New Season Collection',
          sortOrder: 1,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: heroSlider.id,
          image: 'https://picsum.photos/seed/hero-3/1920/800',
          title: 'Free Delivery Nationwide',
          subtitle: 'On orders over ৳1,000 — Shop now and save',
          link: '/shipping-info',
          altText: 'Free Delivery Banner',
          sortOrder: 2,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: heroSlider.id,
          image: 'https://picsum.photos/seed/hero-4/1920/800',
          title: 'Electronics Festival',
          subtitle: 'Best deals on smartphones, laptops & gadgets',
          link: '/category/electronics',
          altText: 'Electronics Festival',
          sortOrder: 3,
          isActive: true,
          target: '_self',
        },
      ];
      for (const item of heroItems) {
        await db.sliderItem.create({ data: item });
        results.sliderItems++;
      }
      results.sliders++;

      // Promo Slider
      const promoSlider = await db.slider.create({
        data: {
          name: 'Promo Slider',
          position: 'home_promo',
          isActive: true,
          autoPlay: true,
          interval: 4000,
        },
      });
      const promoItems = [
        {
          sliderId: promoSlider.id,
          image: 'https://picsum.photos/seed/promo-1/800/400',
          title: 'Flash Deal - 50% Off',
          subtitle: 'Limited time offer on premium products',
          link: '/deals/flash',
          altText: 'Flash Deal',
          sortOrder: 0,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: promoSlider.id,
          image: 'https://picsum.photos/seed/promo-2/800/400',
          title: 'Weekend Special',
          subtitle: 'Extra 20% off with code WEEKEND20',
          link: '/deals/weekend',
          altText: 'Weekend Special',
          sortOrder: 1,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: promoSlider.id,
          image: 'https://picsum.photos/seed/promo-3/800/400',
          title: 'Loyalty Rewards',
          subtitle: 'Earn points on every purchase',
          link: '/rewards',
          altText: 'Loyalty Rewards',
          sortOrder: 2,
          isActive: true,
          target: '_self',
        },
      ];
      for (const item of promoItems) {
        await db.sliderItem.create({ data: item });
        results.sliderItems++;
      }
      results.sliders++;

      // Category Slider
      const categorySlider = await db.slider.create({
        data: {
          name: 'Category Slider',
          position: 'category_top',
          isActive: true,
          autoPlay: true,
          interval: 6000,
        },
      });
      const categoryItems = [
        {
          sliderId: categorySlider.id,
          image: 'https://picsum.photos/seed/cat-electronics/600/400',
          title: 'Electronics',
          subtitle: 'Smartphones, Laptops, Gadgets',
          link: '/category/electronics',
          altText: 'Electronics Category',
          sortOrder: 0,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: categorySlider.id,
          image: 'https://picsum.photos/seed/cat-fashion/600/400',
          title: 'Fashion',
          subtitle: 'Men & Women Clothing',
          link: '/category/fashion',
          altText: 'Fashion Category',
          sortOrder: 1,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: categorySlider.id,
          image: 'https://picsum.photos/seed/cat-home/600/400',
          title: 'Home & Living',
          subtitle: 'Furniture, Decor, Kitchen',
          link: '/category/home-living',
          altText: 'Home & Living Category',
          sortOrder: 2,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: categorySlider.id,
          image: 'https://picsum.photos/seed/cat-beauty/600/400',
          title: 'Beauty & Health',
          subtitle: 'Skincare, Makeup, Wellness',
          link: '/category/beauty-health',
          altText: 'Beauty & Health Category',
          sortOrder: 3,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: categorySlider.id,
          image: 'https://picsum.photos/seed/cat-sports/600/400',
          title: 'Sports & Outdoors',
          subtitle: 'Fitness, Cricket, Football',
          link: '/category/sports',
          altText: 'Sports Category',
          sortOrder: 4,
          isActive: true,
          target: '_self',
        },
      ];
      for (const item of categoryItems) {
        await db.sliderItem.create({ data: item });
        results.sliderItems++;
      }
      results.sliders++;

      // Brand Slider
      const brandSlider = await db.slider.create({
        data: {
          name: 'Brand Slider',
          position: 'home_promo',
          isActive: true,
          autoPlay: true,
          interval: 3000,
        },
      });
      const brandItems = [
        {
          sliderId: brandSlider.id,
          image: 'https://picsum.photos/seed/brand-samsung/400/200',
          title: 'Samsung',
          subtitle: 'Official Store on ShopBD',
          link: '/brand/samsung',
          altText: 'Samsung Brand',
          sortOrder: 0,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: brandSlider.id,
          image: 'https://picsum.photos/seed/brand-apple/400/200',
          title: 'Apple',
          subtitle: 'Authorized Reseller',
          link: '/brand/apple',
          altText: 'Apple Brand',
          sortOrder: 1,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: brandSlider.id,
          image: 'https://picsum.photos/seed/brand-xiaomi/400/200',
          title: 'Xiaomi',
          subtitle: 'Best Value Smartphones',
          link: '/brand/xiaomi',
          altText: 'Xiaomi Brand',
          sortOrder: 2,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: brandSlider.id,
          image: 'https://picsum.photos/seed/brand-walton/400/200',
          title: 'Walton',
          subtitle: 'Proudly Bangladeshi',
          link: '/brand/walton',
          altText: 'Walton Brand',
          sortOrder: 3,
          isActive: true,
          target: '_self',
        },
      ];
      for (const item of brandItems) {
        await db.sliderItem.create({ data: item });
        results.sliderItems++;
      }
      results.sliders++;

      // Deal Slider
      const dealSlider = await db.slider.create({
        data: {
          name: 'Deal Slider',
          position: 'home_hero',
          isActive: true,
          autoPlay: true,
          interval: 3500,
        },
      });
      const dealItems = [
        {
          sliderId: dealSlider.id,
          image: 'https://picsum.photos/seed/deal-1/800/500',
          title: 'Deal of the Day',
          subtitle: 'Up to 80% off — limited quantities',
          link: '/deals/daily',
          altText: 'Deal of the Day',
          sortOrder: 0,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: dealSlider.id,
          image: 'https://picsum.photos/seed/deal-2/800/500',
          title: 'Bundle Offers',
          subtitle: 'Save more when you buy together',
          link: '/deals/bundles',
          altText: 'Bundle Offers',
          sortOrder: 1,
          isActive: true,
          target: '_self',
        },
        {
          sliderId: dealSlider.id,
          image: 'https://picsum.photos/seed/deal-3/800/500',
          title: 'Clearance Sale',
          subtitle: 'Last chance — up to 90% off',
          link: '/deals/clearance',
          altText: 'Clearance Sale',
          sortOrder: 2,
          isActive: true,
          target: '_self',
        },
      ];
      for (const item of dealItems) {
        await db.sliderItem.create({ data: item });
        results.sliderItems++;
      }
      results.sliders++;
    }

    // =====================================================================
    // 8. SEED CMS MENUS (5 entries with MenuItems)
    // =====================================================================
    const existingMenus = await db.menu.count();
    if (existingMenus === 0) {
      // ----- Main Navigation -----
      const mainMenu = await db.menu.create({
        data: { name: 'Main Navigation', location: 'header', isActive: true },
      });
      const mainMenuItems = [
        { menuId: mainMenu.id, label: 'Home', url: '/', sortOrder: 0, isActive: true, target: '_self', icon: 'Home' },
        { menuId: mainMenu.id, label: 'Electronics', url: '/category/electronics', sortOrder: 1, isActive: true, target: '_self', icon: 'Smartphone' },
        { menuId: mainMenu.id, label: 'Fashion', url: '/category/fashion', sortOrder: 2, isActive: true, target: '_self', icon: 'Shirt' },
        { menuId: mainMenu.id, label: 'Home & Living', url: '/category/home-living', sortOrder: 3, isActive: true, target: '_self', icon: 'Sofa' },
        { menuId: mainMenu.id, label: 'Beauty', url: '/category/beauty', sortOrder: 4, isActive: true, target: '_self', icon: 'Sparkles' },
        { menuId: mainMenu.id, label: 'Deals', url: '/deals', sortOrder: 5, isActive: true, target: '_self', icon: 'Tag' },
        { menuId: mainMenu.id, label: 'Contact', url: '/contact-us', sortOrder: 6, isActive: true, target: '_self', icon: 'Phone' },
      ];
      for (const item of mainMenuItems) {
        await db.menuItem.create({ data: item });
        results.menuItems++;
      }

      // Create children for Electronics
      const electronicsItem = await db.menuItem.findFirst({
        where: { menuId: mainMenu.id, label: 'Electronics' },
      });
      if (electronicsItem) {
        const electronicsChildren = [
          { menuId: mainMenu.id, parentId: electronicsItem.id, label: 'Smartphones', url: '/category/electronics/smartphones', sortOrder: 0, isActive: true, target: '_self' },
          { menuId: mainMenu.id, parentId: electronicsItem.id, label: 'Laptops', url: '/category/electronics/laptops', sortOrder: 1, isActive: true, target: '_self' },
          { menuId: mainMenu.id, parentId: electronicsItem.id, label: 'Accessories', url: '/category/electronics/accessories', sortOrder: 2, isActive: true, target: '_self' },
        ];
        for (const child of electronicsChildren) {
          await db.menuItem.create({ data: child });
          results.menuItems++;
        }
      }

      // Create children for Fashion
      const fashionItem = await db.menuItem.findFirst({
        where: { menuId: mainMenu.id, label: 'Fashion' },
      });
      if (fashionItem) {
        const fashionChildren = [
          { menuId: mainMenu.id, parentId: fashionItem.id, label: 'Men', url: '/category/fashion/men', sortOrder: 0, isActive: true, target: '_self' },
          { menuId: mainMenu.id, parentId: fashionItem.id, label: 'Women', url: '/category/fashion/women', sortOrder: 1, isActive: true, target: '_self' },
          { menuId: mainMenu.id, parentId: fashionItem.id, label: 'Kids', url: '/category/fashion/kids', sortOrder: 2, isActive: true, target: '_self' },
          { menuId: mainMenu.id, parentId: fashionItem.id, label: 'Traditional Wear', url: '/category/fashion/traditional', sortOrder: 3, isActive: true, target: '_self' },
        ];
        for (const child of fashionChildren) {
          await db.menuItem.create({ data: child });
          results.menuItems++;
        }
      }

      results.menus++;

      // ----- Footer Menu 1 -----
      const footerMenu1 = await db.menu.create({
        data: { name: 'Footer Menu 1', location: 'footer', isActive: true },
      });
      const footer1Items = [
        { menuId: footerMenu1.id, label: 'About Us', url: '/about-us', sortOrder: 0, isActive: true, target: '_self' },
        { menuId: footerMenu1.id, label: 'Contact Us', url: '/contact-us', sortOrder: 1, isActive: true, target: '_self' },
        { menuId: footerMenu1.id, label: 'Careers', url: '/careers', sortOrder: 2, isActive: true, target: '_self' },
        { menuId: footerMenu1.id, label: 'Blog', url: '/blog', sortOrder: 3, isActive: true, target: '_self' },
        { menuId: footerMenu1.id, label: 'Press', url: '/press', sortOrder: 4, isActive: true, target: '_self' },
      ];
      for (const item of footer1Items) {
        await db.menuItem.create({ data: item });
        results.menuItems++;
      }
      results.menus++;

      // ----- Footer Menu 2 -----
      const footerMenu2 = await db.menu.create({
        data: { name: 'Footer Menu 2', location: 'footer', isActive: true },
      });
      const footer2Items = [
        { menuId: footerMenu2.id, label: 'Terms & Conditions', url: '/terms-and-conditions', sortOrder: 0, isActive: true, target: '_self' },
        { menuId: footerMenu2.id, label: 'Privacy Policy', url: '/privacy-policy', sortOrder: 1, isActive: true, target: '_self' },
        { menuId: footerMenu2.id, label: 'Return Policy', url: '/return-policy', sortOrder: 2, isActive: true, target: '_self' },
        { menuId: footerMenu2.id, label: 'Shipping Policy', url: '/shipping-policy', sortOrder: 3, isActive: true, target: '_self' },
        { menuId: footerMenu2.id, label: 'FAQ', url: '/faq', sortOrder: 4, isActive: true, target: '_self' },
      ];
      for (const item of footer2Items) {
        await db.menuItem.create({ data: item });
        results.menuItems++;
      }
      results.menus++;

      // ----- Mobile Menu -----
      const mobileMenu = await db.menu.create({
        data: { name: 'Mobile Menu', location: 'mobile', isActive: true },
      });
      const mobileItems = [
        { menuId: mobileMenu.id, label: 'Home', url: '/', sortOrder: 0, isActive: true, target: '_self', icon: 'Home' },
        { menuId: mobileMenu.id, label: 'Categories', url: '/categories', sortOrder: 1, isActive: true, target: '_self', icon: 'Grid' },
        { menuId: mobileMenu.id, label: 'Deals', url: '/deals', sortOrder: 2, isActive: true, target: '_self', icon: 'Tag' },
        { menuId: mobileMenu.id, label: 'My Orders', url: '/account/orders', sortOrder: 3, isActive: true, target: '_self', icon: 'Package' },
        { menuId: mobileMenu.id, label: 'Cart', url: '/cart', sortOrder: 4, isActive: true, target: '_self', icon: 'ShoppingCart' },
        { menuId: mobileMenu.id, label: 'Account', url: '/account', sortOrder: 5, isActive: true, target: '_self', icon: 'User' },
        { menuId: mobileMenu.id, label: 'Wishlist', url: '/wishlist', sortOrder: 6, isActive: true, target: '_self', icon: 'Heart' },
        { menuId: mobileMenu.id, label: 'Support', url: '/support', sortOrder: 7, isActive: true, target: '_self', icon: 'HelpCircle' },
      ];
      for (const item of mobileItems) {
        await db.menuItem.create({ data: item });
        results.menuItems++;
      }

      // Create children for Categories on mobile
      const mobileCategories = await db.menuItem.findFirst({
        where: { menuId: mobileMenu.id, label: 'Categories' },
      });
      if (mobileCategories) {
        const catChildren = [
          { menuId: mobileMenu.id, parentId: mobileCategories.id, label: 'Electronics', url: '/category/electronics', sortOrder: 0, isActive: true, target: '_self' },
          { menuId: mobileMenu.id, parentId: mobileCategories.id, label: 'Fashion', url: '/category/fashion', sortOrder: 1, isActive: true, target: '_self' },
          { menuId: mobileMenu.id, parentId: mobileCategories.id, label: 'Home & Living', url: '/category/home-living', sortOrder: 2, isActive: true, target: '_self' },
          { menuId: mobileMenu.id, parentId: mobileCategories.id, label: 'Beauty', url: '/category/beauty', sortOrder: 3, isActive: true, target: '_self' },
        ];
        for (const child of catChildren) {
          await db.menuItem.create({ data: child });
          results.menuItems++;
        }
      }
      results.menus++;

      // ----- Sidebar Menu -----
      const sidebarMenu = await db.menu.create({
        data: { name: 'Sidebar Menu', location: 'sidebar', isActive: true },
      });
      const sidebarItems = [
        { menuId: sidebarMenu.id, label: 'Dashboard', url: '/account/dashboard', sortOrder: 0, isActive: true, target: '_self', icon: 'LayoutDashboard' },
        { menuId: sidebarMenu.id, label: 'My Profile', url: '/account/profile', sortOrder: 1, isActive: true, target: '_self', icon: 'User' },
        { menuId: sidebarMenu.id, label: 'My Orders', url: '/account/orders', sortOrder: 2, isActive: true, target: '_self', icon: 'Package' },
        { menuId: sidebarMenu.id, label: 'My Addresses', url: '/account/addresses', sortOrder: 3, isActive: true, target: '_self', icon: 'MapPin' },
        { menuId: sidebarMenu.id, label: 'My Wishlist', url: '/account/wishlist', sortOrder: 4, isActive: true, target: '_self', icon: 'Heart' },
        { menuId: sidebarMenu.id, label: 'My Reviews', url: '/account/reviews', sortOrder: 5, isActive: true, target: '_self', icon: 'Star' },
        { menuId: sidebarMenu.id, label: 'Settings', url: '/account/settings', sortOrder: 6, isActive: true, target: '_self', icon: 'Settings' },
      ];
      for (const item of sidebarItems) {
        await db.menuItem.create({ data: item });
        results.menuItems++;
      }

      // Create children for My Orders
      const myOrdersItem = await db.menuItem.findFirst({
        where: { menuId: sidebarMenu.id, label: 'My Orders' },
      });
      if (myOrdersItem) {
        const orderChildren = [
          { menuId: sidebarMenu.id, parentId: myOrdersItem.id, label: 'Active Orders', url: '/account/orders/active', sortOrder: 0, isActive: true, target: '_self' },
          { menuId: sidebarMenu.id, parentId: myOrdersItem.id, label: 'Completed Orders', url: '/account/orders/completed', sortOrder: 1, isActive: true, target: '_self' },
          { menuId: sidebarMenu.id, parentId: myOrdersItem.id, label: 'Returned Orders', url: '/account/orders/returned', sortOrder: 2, isActive: true, target: '_self' },
        ];
        for (const child of orderChildren) {
          await db.menuItem.create({ data: child });
          results.menuItems++;
        }
      }
      results.menus++;
    }

    // =====================================================================
    // 9. SEED CMS BLOCKS (5 entries)
    // =====================================================================
    const existingBlocks = await db.cmsBlock.count();
    if (existingBlocks === 0) {
      const blocksData = [
        {
          name: 'Welcome Banner',
          identifier: 'welcome-banner',
          content: `<div class="welcome-banner" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 3rem 2rem; border-radius: 12px; text-align: center; margin-bottom: 2rem;">
  <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">Welcome to ShopBD 🛍️</h2>
  <p style="font-size: 1.1rem; opacity: 0.9; max-width: 600px; margin: 0 auto 1.5rem;">Bangladesh's most trusted online marketplace. Discover millions of products from thousands of verified sellers.</p>
  <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
    <a href="/deals" style="background: white; color: #764ba2; padding: 0.75rem 2rem; border-radius: 8px; text-decoration: none; font-weight: 600;">🔥 Today's Deals</a>
    <a href="/new-arrivals" style="background: rgba(255,255,255,0.2); color: white; padding: 0.75rem 2rem; border-radius: 8px; text-decoration: none; font-weight: 600; border: 1px solid rgba(255,255,255,0.4);">✨ New Arrivals</a>
  </div>
</div>`,
          type: 'html',
          isActive: true,
        },
        {
          name: 'Featured Categories',
          identifier: 'featured-categories',
          content: `<div class="featured-categories" style="padding: 2rem 0;">
  <h2 style="text-align: center; margin-bottom: 2rem; font-size: 1.75rem;">Shop by Category</h2>
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1.5rem; max-width: 1200px; margin: 0 auto;">
    <a href="/category/electronics" class="category-card" style="text-align: center; padding: 1.5rem; border-radius: 12px; background: #f8fafc; text-decoration: none; color: inherit; transition: transform 0.2s;">
      <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">📱</div>
      <h3 style="font-size: 1rem; margin: 0;">Electronics</h3>
      <p style="font-size: 0.8rem; color: #64748b; margin: 0.25rem 0 0;">5,000+ Products</p>
    </a>
    <a href="/category/fashion" class="category-card" style="text-align: center; padding: 1.5rem; border-radius: 12px; background: #f8fafc; text-decoration: none; color: inherit;">
      <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">👗</div>
      <h3 style="font-size: 1rem; margin: 0;">Fashion</h3>
      <p style="font-size: 0.8rem; color: #64748b; margin: 0.25rem 0 0;">8,000+ Products</p>
    </a>
    <a href="/category/home-living" class="category-card" style="text-align: center; padding: 1.5rem; border-radius: 12px; background: #f8fafc; text-decoration: none; color: inherit;">
      <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🏠</div>
      <h3 style="font-size: 1rem; margin: 0;">Home & Living</h3>
      <p style="font-size: 0.8rem; color: #64748b; margin: 0.25rem 0 0;">3,500+ Products</p>
    </a>
    <a href="/category/beauty" class="category-card" style="text-align: center; padding: 1.5rem; border-radius: 12px; background: #f8fafc; text-decoration: none; color: inherit;">
      <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">💄</div>
      <h3 style="font-size: 1rem; margin: 0;">Beauty</h3>
      <p style="font-size: 0.8rem; color: #64748b; margin: 0.25rem 0 0;">2,000+ Products</p>
    </a>
    <a href="/category/sports" class="category-card" style="text-align: center; padding: 1.5rem; border-radius: 12px; background: #f8fafc; text-decoration: none; color: inherit;">
      <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">⚽</div>
      <h3 style="font-size: 1rem; margin: 0;">Sports</h3>
      <p style="font-size: 0.8rem; color: #64748b; margin: 0.25rem 0 0;">1,200+ Products</p>
    </a>
    <a href="/category/books" class="category-card" style="text-align: center; padding: 1.5rem; border-radius: 12px; background: #f8fafc; text-decoration: none; color: inherit;">
      <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">📚</div>
      <h3 style="font-size: 1rem; margin: 0;">Books</h3>
      <p style="font-size: 0.8rem; color: #64748b; margin: 0.25rem 0 0;">4,000+ Products</p>
    </a>
  </div>
</div>`,
          type: 'html',
          isActive: true,
        },
        {
          name: 'Newsletter Signup',
          identifier: 'newsletter-signup',
          content: `<div class="newsletter-signup" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 3rem 2rem; border-radius: 12px; text-align: center; margin: 2rem 0;">
  <h2 style="font-size: 1.75rem; margin-bottom: 0.5rem;">Stay in the Loop! 📬</h2>
  <p style="opacity: 0.9; max-width: 500px; margin: 0 auto 1.5rem;">Subscribe to our newsletter for exclusive deals, new arrivals, and insider-only discounts.</p>
  <form style="display: flex; gap: 0.5rem; max-width: 450px; margin: 0 auto; flex-wrap: wrap; justify-content: center;">
    <input type="email" placeholder="Enter your email" style="flex: 1; min-width: 250px; padding: 0.75rem 1rem; border-radius: 8px; border: none; font-size: 1rem;" />
    <button type="submit" style="background: #1e293b; color: white; padding: 0.75rem 1.5rem; border-radius: 8px; border: none; font-weight: 600; cursor: pointer;">Subscribe</button>
  </form>
  <p style="font-size: 0.75rem; opacity: 0.7; margin-top: 1rem;">No spam, unsubscribe anytime. We respect your privacy.</p>
</div>`,
          type: 'html',
          isActive: true,
        },
        {
          name: 'Trust Badges',
          identifier: 'trust-badges',
          content: `<div class="trust-badges" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; padding: 2rem 0; max-width: 1200px; margin: 0 auto;">
  <div style="text-align: center; padding: 1.5rem;">
    <div style="font-size: 2rem; margin-bottom: 0.5rem;">🔒</div>
    <h3 style="font-size: 1rem; margin: 0 0 0.25rem;">Secure Payments</h3>
    <p style="font-size: 0.85rem; color: #64748b; margin: 0;">All transactions are encrypted and secure</p>
  </div>
  <div style="text-align: center; padding: 1.5rem;">
    <div style="font-size: 2rem; margin-bottom: 0.5rem;">🚚</div>
    <h3 style="font-size: 1rem; margin: 0 0 0.25rem;">Fast Delivery</h3>
    <p style="font-size: 0.85rem; color: #64748b; margin: 0;">Nationwide delivery in 1-7 days</p>
  </div>
  <div style="text-align: center; padding: 1.5rem;">
    <div style="font-size: 2rem; margin-bottom: 0.5rem;">↩️</div>
    <h3 style="font-size: 1rem; margin: 0 0 0.25rem;">Easy Returns</h3>
    <p style="font-size: 0.85rem; color: #64748b; margin: 0;">7-day hassle-free return policy</p>
  </div>
  <div style="text-align: center; padding: 1.5rem;">
    <div style="font-size: 2rem; margin-bottom: 0.5rem;">💬</div>
    <h3 style="font-size: 1rem; margin: 0 0 0.25rem;">24/7 Support</h3>
    <p style="font-size: 0.85rem; color: #64748b; margin: 0;">Always here to help you</p>
  </div>
</div>`,
          type: 'html',
          isActive: true,
        },
        {
          name: 'Footer Info',
          identifier: 'footer-info',
          content: `<div class="footer-info" style="background: #1e293b; color: #e2e8f0; padding: 3rem 2rem;">
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 2rem; max-width: 1200px; margin: 0 auto;">
    <div>
      <h3 style="color: white; font-size: 1.25rem; margin-bottom: 1rem;">🛒 ShopBD</h3>
      <p style="font-size: 0.9rem; line-height: 1.6; margin: 0;">Bangladesh's most trusted online marketplace. Connecting millions of buyers with verified sellers since 2020.</p>
      <div style="margin-top: 1rem; display: flex; gap: 0.75rem;">
        <a href="#" style="color: #94a3b8; font-size: 1.25rem;">📘</a>
        <a href="#" style="color: #94a3b8; font-size: 1.25rem;">🐦</a>
        <a href="#" style="color: #94a3b8; font-size: 1.25rem;">📸</a>
        <a href="#" style="color: #94a3b8; font-size: 1.25rem;">▶️</a>
      </div>
    </div>
    <div>
      <h4 style="color: white; margin-bottom: 1rem;">Contact Us</h4>
      <ul style="list-style: none; padding: 0; margin: 0; font-size: 0.9rem; line-height: 2;">
        <li>📞 +880 1711-SHOPBD</li>
        <li>📧 support@shopbd.com</li>
        <li>📍 12 Gulshan Avenue, Dhaka</li>
        <li>⏰ 24/7 Customer Support</li>
      </ul>
    </div>
    <div>
      <h4 style="color: white; margin-bottom: 1rem;">Payment Methods</h4>
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
        <span style="background: #334155; padding: 0.5rem 0.75rem; border-radius: 4px; font-size: 0.8rem;">💳 Visa</span>
        <span style="background: #334155; padding: 0.5rem 0.75rem; border-radius: 4px; font-size: 0.8rem;">💳 Mastercard</span>
        <span style="background: #334155; padding: 0.5rem 0.75rem; border-radius: 4px; font-size: 0.8rem;">📱 bKash</span>
        <span style="background: #334155; padding: 0.5rem 0.75rem; border-radius: 4px; font-size: 0.8rem;">📱 Nagad</span>
        <span style="background: #334155; padding: 0.5rem 0.75rem; border-radius: 4px; font-size: 0.8rem;">🏦 Bank Transfer</span>
        <span style="background: #334155; padding: 0.5rem 0.75rem; border-radius: 4px; font-size: 0.8rem;">💵 COD</span>
      </div>
    </div>
    <div>
      <h4 style="color: white; margin-bottom: 1rem;">Download Our App</h4>
      <p style="font-size: 0.85rem; margin-bottom: 0.75rem;">Shop on the go with the ShopBD app</p>
      <div style="display: flex; flex-direction: column; gap: 0.5rem;">
        <a href="#" style="background: #334155; padding: 0.5rem 1rem; border-radius: 6px; color: white; text-decoration: none; font-size: 0.85rem; display: inline-block; width: fit-content;">📱 App Store</a>
        <a href="#" style="background: #334155; padding: 0.5rem 1rem; border-radius: 6px; color: white; text-decoration: none; font-size: 0.85rem; display: inline-block; width: fit-content;">🤖 Google Play</a>
      </div>
    </div>
  </div>
  <div style="border-top: 1px solid #334155; margin-top: 2rem; padding-top: 1.5rem; text-align: center; font-size: 0.85rem; color: #94a3b8;">
    <p style="margin: 0;">© 2025 ShopBD Inc. All rights reserved. | Made with ❤️ in Bangladesh</p>
  </div>
</div>`,
          type: 'html',
          isActive: true,
        },
      ];

      for (const block of blocksData) {
        await db.cmsBlock.create({ data: block });
      }
      results.blocks = blocksData.length;
    }

    // =====================================================================
    // Return results
    // =====================================================================
    return NextResponse.json({
      success: true,
      message: 'Seed data created successfully',
      data: results,
    });
  } catch (error: unknown) {
    console.error('Seed error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error occurred';
    return NextResponse.json(
      { success: false, message: 'Seed failed', error: message },
      { status: 500 }
    );
  }
}
