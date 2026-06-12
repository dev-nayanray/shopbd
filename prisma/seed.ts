import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.activityLog.deleteMany();
  await prisma.pageView.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.ticketReply.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.blogComment.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.blogCategory.deleteMany();
  await prisma.vendorWithdrawal.deleteMany();
  await prisma.shippingMethod.deleteMany();
  await prisma.shippingZone.deleteMany();
  await prisma.reviewHelpful.deleteMany();
  await prisma.review.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.orderStatusHistory.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.giftCard.deleteMany();
  await prisma.flashDeal.deleteMany();
  await prisma.productAttribute.deleteMany();
  await prisma.productVariation.deleteMany();
  await prisma.product.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.vendorProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.setting.deleteMany();

  console.log('✅ Cleaned existing data');

  // ============ USERS ============
  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@shopbd.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'admin',
      phone: '+8801711000000',
      status: 'active',
      loyaltyPoints: 0,
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: 'customer@shopbd.com',
      name: 'Rahim Ahmed',
      password: hashedPassword,
      role: 'customer',
      phone: '+8801712000000',
      status: 'active',
      loyaltyPoints: 250,
      referralCode: 'RAHIM2024',
    },
  });

  const vendor = await prisma.user.create({
    data: {
      email: 'vendor@shopbd.com',
      name: 'Karim Store',
      password: hashedPassword,
      role: 'vendor',
      phone: '+8801713000000',
      status: 'active',
      loyaltyPoints: 0,
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      email: 'fatima@example.com',
      name: 'Fatima Begum',
      password: hashedPassword,
      role: 'customer',
      phone: '+8801714000000',
      status: 'active',
      loyaltyPoints: 120,
    },
  });

  console.log('✅ Created users');

  // ============ ADDRESSES ============
  await prisma.address.createMany({
    data: [
      {
        userId: customer.id,
        label: 'Home',
        firstName: 'Rahim',
        lastName: 'Ahmed',
        phone: '+8801712000000',
        street: '123 Gulshan Avenue',
        city: 'Dhaka',
        state: 'Dhaka',
        zipCode: '1212',
        country: 'Bangladesh',
        isDefault: true,
      },
      {
        userId: customer.id,
        label: 'Office',
        firstName: 'Rahim',
        lastName: 'Ahmed',
        phone: '+8801712000001',
        street: '456 Motijheel C/A',
        city: 'Dhaka',
        state: 'Dhaka',
        zipCode: '1223',
        country: 'Bangladesh',
        isDefault: false,
      },
      {
        userId: customer2.id,
        label: 'Home',
        firstName: 'Fatima',
        lastName: 'Begum',
        phone: '+8801714000000',
        street: '789 Dhanmondi Road',
        city: 'Dhaka',
        state: 'Dhaka',
        zipCode: '1205',
        country: 'Bangladesh',
        isDefault: true,
      },
    ],
  });

  console.log('✅ Created addresses');

  // ============ VENDOR PROFILE ============
  const vendorProfile = await prisma.vendorProfile.create({
    data: {
      userId: vendor.id,
      storeName: 'Karim Electronics',
      storeSlug: 'karim-electronics',
      description: 'Your trusted source for electronics and gadgets in Bangladesh',
      phone: '+8801713000000',
      address: 'Banani, Dhaka',
      commissionRate: 10,
      balance: 15000,
      totalEarnings: 85000,
      status: 'approved',
      bankName: 'Dutch-Bangla Bank',
      bankAccount: '1234567890',
      bankBranch: 'Banani Branch',
    },
  });

  console.log('✅ Created vendor profile');

  // ============ CATEGORIES ============
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Latest gadgets, smartphones, laptops, and electronic accessories',
        image: '/categories/electronics.jpg',
        sortOrder: 1,
        isActive: true,
        metaTitle: 'Electronics - ShopBD',
        metaDescription: 'Shop the latest electronics at best prices in Bangladesh',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Fashion',
        slug: 'fashion',
        description: 'Trendy clothing, shoes, and accessories for men and women',
        image: '/categories/fashion.jpg',
        sortOrder: 2,
        isActive: true,
        metaTitle: 'Fashion - ShopBD',
        metaDescription: 'Discover trendy fashion items at ShopBD',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Home & Living',
        slug: 'home-living',
        description: 'Furniture, decor, and essentials for your home',
        image: '/categories/home-living.jpg',
        sortOrder: 3,
        isActive: true,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Beauty & Health',
        slug: 'beauty-health',
        description: 'Skincare, makeup, and health products',
        image: '/categories/beauty-health.jpg',
        sortOrder: 4,
        isActive: true,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Sports & Outdoors',
        slug: 'sports-outdoors',
        description: 'Sports equipment, fitness gear, and outdoor essentials',
        image: '/categories/sports-outdoors.jpg',
        sortOrder: 5,
        isActive: true,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Books & Stationery',
        slug: 'books-stationery',
        description: 'Books, office supplies, and stationery items',
        image: '/categories/books-stationery.jpg',
        sortOrder: 6,
        isActive: true,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Toys & Games',
        slug: 'toys-games',
        description: 'Fun toys and games for all ages',
        image: '/categories/toys-games.jpg',
        sortOrder: 7,
        isActive: true,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Food & Groceries',
        slug: 'food-groceries',
        description: 'Fresh food, snacks, and grocery essentials',
        image: '/categories/food-groceries.jpg',
        sortOrder: 8,
        isActive: true,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Jewelry & Accessories',
        slug: 'jewelry-accessories',
        description: 'Beautiful jewelry and fashion accessories',
        image: '/categories/jewelry-accessories.jpg',
        sortOrder: 9,
        isActive: true,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Automotive',
        slug: 'automotive',
        description: 'Car accessories, parts, and maintenance products',
        image: '/categories/automotive.jpg',
        sortOrder: 10,
        isActive: true,
      },
    }),
  ]);

  console.log('✅ Created categories');

  // ============ BRANDS ============
  const brands = await Promise.all([
    prisma.brand.create({
      data: {
        name: 'TechVision',
        slug: 'techvision',
        description: 'Leading technology brand offering cutting-edge electronics',
        website: 'https://techvision.example.com',
        isActive: true,
      },
    }),
    prisma.brand.create({
      data: {
        name: 'StyleHub',
        slug: 'stylehub',
        description: 'Premium fashion brand for modern lifestyles',
        website: 'https://stylehub.example.com',
        isActive: true,
      },
    }),
    prisma.brand.create({
      data: {
        name: 'HomeGlow',
        slug: 'homeglow',
        description: 'Transform your home with elegant decor and furniture',
        website: 'https://homeglow.example.com',
        isActive: true,
      },
    }),
    prisma.brand.create({
      data: {
        name: 'PureCare',
        slug: 'purecare',
        description: 'Natural beauty and health products you can trust',
        website: 'https://purecare.example.com',
        isActive: true,
      },
    }),
    prisma.brand.create({
      data: {
        name: 'ActiveLife',
        slug: 'activelife',
        description: 'Sports and fitness gear for active individuals',
        website: 'https://activelife.example.com',
        isActive: true,
      },
    }),
    prisma.brand.create({
      data: {
        name: 'BookWorm',
        slug: 'bookworm',
        description: 'Quality books and stationery for readers and professionals',
        isActive: true,
      },
    }),
    prisma.brand.create({
      data: {
        name: 'PlayZone',
        slug: 'playzone',
        description: 'Fun and educational toys for children of all ages',
        isActive: true,
      },
    }),
    prisma.brand.create({
      data: {
        name: 'FreshMart',
        slug: 'freshmart',
        description: 'Fresh groceries and food products delivered to your door',
        isActive: true,
      },
    }),
    prisma.brand.create({
      data: {
        name: 'GemCraft',
        slug: 'gemcraft',
        description: 'Handcrafted jewelry with precious and semi-precious stones',
        isActive: true,
      },
    }),
    prisma.brand.create({
      data: {
        name: 'AutoPro',
        slug: 'autopro',
        description: 'Professional automotive parts and accessories',
        isActive: true,
      },
    }),
  ]);

  console.log('✅ Created brands');

  // Helper to look up category/brand by slug
  const catMap = Object.fromEntries(categories.map(c => [c.slug, c]));
  const brandMap = Object.fromEntries(brands.map(b => [b.slug, b]));

  // ============ PRODUCTS ============
  const products = await Promise.all([
    // 1. Electronics
    prisma.product.create({
      data: {
        name: 'TechVision Pro 15 Smartphone',
        slug: 'techvision-pro-15-smartphone',
        description: 'Experience the future of mobile technology with the TechVision Pro 15. Featuring a stunning 6.7-inch AMOLED display, powerful Snapdragon processor, and a 108MP triple camera system. Perfect for photography enthusiasts and power users alike. With 12GB RAM and 256GB storage, multitasking is a breeze.',
        shortDesc: 'Premium smartphone with 108MP camera and 6.7" AMOLED display',
        sku: 'TV-PRO15-001',
        price: 45999,
        comparePrice: 52999,
        costPrice: 38000,
        images: JSON.stringify(['/products/smartphone-1.jpg', '/products/smartphone-2.jpg', '/products/smartphone-3.jpg']),
        mainImage: '/products/smartphone-1.jpg',
        stock: 50,
        weight: 0.195,
        tags: JSON.stringify(['smartphone', '5g', 'camera', 'techvision']),
        isActive: true,
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: true,
        categoryId: catMap['electronics'].id,
        brandId: brandMap['techvision'].id,
      },
    }),
    // 2. Electronics
    prisma.product.create({
      data: {
        name: 'TechVision UltraBook 14 Laptop',
        slug: 'techvision-ultrabook-14-laptop',
        description: 'Ultra-thin and lightweight laptop powered by the latest Intel Core i7 processor. Features a brilliant 14-inch 2K display, 16GB RAM, 512GB SSD, and all-day battery life. Ideal for professionals and students who demand performance on the go.',
        shortDesc: 'Ultra-thin laptop with Intel i7, 16GB RAM, 512GB SSD',
        sku: 'TV-UB14-001',
        price: 78999,
        comparePrice: 89999,
        costPrice: 65000,
        images: JSON.stringify(['/products/laptop-1.jpg', '/products/laptop-2.jpg']),
        mainImage: '/products/laptop-1.jpg',
        stock: 30,
        weight: 1.4,
        tags: JSON.stringify(['laptop', 'ultrabook', 'intel', 'techvision']),
        isActive: true,
        isFeatured: true,
        isNewArrival: false,
        isBestSeller: true,
        categoryId: catMap['electronics'].id,
        brandId: brandMap['techvision'].id,
      },
    }),
    // 3. Electronics - Wireless Earbuds
    prisma.product.create({
      data: {
        name: 'TechVision AirPods Pro',
        slug: 'techvision-airpods-pro',
        description: 'Premium wireless earbuds with active noise cancellation, spatial audio, and up to 30 hours of battery life with the charging case. IPX5 water resistant with customizable fit ear tips.',
        shortDesc: 'Wireless earbuds with ANC and 30hr battery',
        sku: 'TV-AP-PRO-001',
        price: 8999,
        comparePrice: 12999,
        costPrice: 5500,
        images: JSON.stringify(['/products/earbuds-1.jpg', '/products/earbuds-2.jpg']),
        mainImage: '/products/earbuds-1.jpg',
        stock: 100,
        weight: 0.056,
        tags: JSON.stringify(['earbuds', 'wireless', 'anc', 'techvision']),
        isActive: true,
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: false,
        categoryId: catMap['electronics'].id,
        brandId: brandMap['techvision'].id,
      },
    }),
    // 4. Fashion - Men's Shirt
    prisma.product.create({
      data: {
        name: 'StyleHub Premium Cotton Shirt',
        slug: 'stylehub-premium-cotton-shirt',
        description: 'Crafted from 100% premium Egyptian cotton, this formal shirt offers unmatched comfort and style. Features a slim fit cut, spread collar, and single cuff. Available in multiple colors and sizes. Machine washable and wrinkle-resistant.',
        shortDesc: 'Premium Egyptian cotton formal shirt - slim fit',
        sku: 'SH-SHIRT-001',
        price: 2499,
        comparePrice: 3299,
        costPrice: 1200,
        images: JSON.stringify(['/products/shirt-1.jpg', '/products/shirt-2.jpg', '/products/shirt-3.jpg']),
        mainImage: '/products/shirt-1.jpg',
        stock: 200,
        weight: 0.25,
        tags: JSON.stringify(['shirt', 'cotton', 'formal', 'stylehub']),
        isActive: true,
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: true,
        categoryId: catMap['fashion'].id,
        brandId: brandMap['stylehub'].id,
      },
    }),
    // 5. Fashion - Women's Saree
    prisma.product.create({
      data: {
        name: 'StyleHub Silk Saree Collection',
        slug: 'stylehub-silk-saree',
        description: 'Elegant handwoven silk saree with intricate golden thread work. Perfect for weddings, festivals, and special occasions. Comes with matching blouse piece. The rich fabric drapes beautifully and adds a touch of sophistication to any occasion.',
        shortDesc: 'Handwoven silk saree with golden thread work',
        sku: 'SH-SAREE-001',
        price: 5999,
        comparePrice: 7999,
        costPrice: 3200,
        images: JSON.stringify(['/products/saree-1.jpg', '/products/saree-2.jpg']),
        mainImage: '/products/saree-1.jpg',
        stock: 75,
        weight: 0.6,
        tags: JSON.stringify(['saree', 'silk', 'traditional', 'wedding']),
        isActive: true,
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: false,
        categoryId: catMap['fashion'].id,
        brandId: brandMap['stylehub'].id,
      },
    }),
    // 6. Fashion - Sneakers
    prisma.product.create({
      data: {
        name: 'StyleHub Urban Runner Sneakers',
        slug: 'stylehub-urban-runner-sneakers',
        description: 'Lightweight and breathable running sneakers with responsive cushioning. Features a mesh upper for ventilation, rubber outsole for grip, and padded collar for comfort. Perfect for daily running and casual wear.',
        shortDesc: 'Lightweight running sneakers with responsive cushioning',
        sku: 'SH-SNEAK-001',
        price: 3999,
        comparePrice: 4999,
        costPrice: 2000,
        images: JSON.stringify(['/products/sneakers-1.jpg', '/products/sneakers-2.jpg']),
        mainImage: '/products/sneakers-1.jpg',
        stock: 150,
        weight: 0.7,
        tags: JSON.stringify(['sneakers', 'running', 'casual', 'shoes']),
        isActive: true,
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: false,
        categoryId: catMap['fashion'].id,
        brandId: brandMap['stylehub'].id,
      },
    }),
    // 7. Home & Living - Sofa
    prisma.product.create({
      data: {
        name: 'HomeGlow 3-Seater Fabric Sofa',
        slug: 'homeglow-3-seater-fabric-sofa',
        description: 'Modern 3-seater fabric sofa with solid wood frame and high-density foam cushions. Features a sleek design that complements any living room. Easy to clean fabric with removable cushion covers. Assembly required.',
        shortDesc: 'Modern 3-seater sofa with solid wood frame',
        sku: 'HG-SOFA-001',
        price: 24999,
        comparePrice: 32999,
        costPrice: 18000,
        images: JSON.stringify(['/products/sofa-1.jpg', '/products/sofa-2.jpg']),
        mainImage: '/products/sofa-1.jpg',
        stock: 10,
        weight: 45,
        dimensions: JSON.stringify({ length: 210, width: 90, height: 85 }),
        tags: JSON.stringify(['sofa', 'furniture', 'living room', 'homeglow']),
        isActive: true,
        isFeatured: true,
        isNewArrival: false,
        isBestSeller: false,
        categoryId: catMap['home-living'].id,
        brandId: brandMap['homeglow'].id,
      },
    }),
    // 8. Home & Living - Table Lamp
    prisma.product.create({
      data: {
        name: 'HomeGlow LED Smart Table Lamp',
        slug: 'homeglow-led-smart-table-lamp',
        description: 'Adjustable LED table lamp with smart touch control and 5 brightness levels. Features 3 color temperatures (warm, natural, cool), USB charging port, and memory function. Eye-caring technology for comfortable reading.',
        shortDesc: 'Smart LED table lamp with USB charging and touch control',
        sku: 'HG-LAMP-001',
        price: 1899,
        comparePrice: 2499,
        costPrice: 900,
        images: JSON.stringify(['/products/lamp-1.jpg', '/products/lamp-2.jpg']),
        mainImage: '/products/lamp-1.jpg',
        stock: 80,
        weight: 0.8,
        tags: JSON.stringify(['lamp', 'led', 'smart', 'homeglow']),
        isActive: true,
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: false,
        categoryId: catMap['home-living'].id,
        brandId: brandMap['homeglow'].id,
      },
    }),
    // 9. Beauty & Health - Face Cream
    prisma.product.create({
      data: {
        name: 'PureCare Vitamin C Brightening Cream',
        slug: 'purecare-vitamin-c-brightening-cream',
        description: 'Advanced brightening cream infused with Vitamin C, Niacinamide, and Hyaluronic Acid. Reduces dark spots, evens skin tone, and provides deep hydration. Suitable for all skin types. Dermatologically tested and paraben-free.',
        shortDesc: 'Vitamin C face cream for brightening and hydration',
        sku: 'PC-VC-CREAM-001',
        price: 1299,
        comparePrice: 1699,
        costPrice: 500,
        images: JSON.stringify(['/products/cream-1.jpg', '/products/cream-2.jpg']),
        mainImage: '/products/cream-1.jpg',
        stock: 200,
        weight: 0.15,
        tags: JSON.stringify(['skincare', 'vitamin c', 'brightening', 'purecare']),
        isActive: true,
        isFeatured: true,
        isNewArrival: false,
        isBestSeller: true,
        categoryId: catMap['beauty-health'].id,
        brandId: brandMap['purecare'].id,
      },
    }),
    // 10. Beauty & Health - Hair Oil
    prisma.product.create({
      data: {
        name: 'PureCare Coconut Hair Oil',
        slug: 'purecare-coconut-hair-oil',
        description: '100% pure cold-pressed coconut hair oil enriched with vitamin E. Strengthens hair roots, reduces hair fall, and promotes healthy growth. Suitable for all hair types. Free from chemicals and artificial additives.',
        shortDesc: 'Pure cold-pressed coconut oil for healthy hair',
        sku: 'PC-HOIL-001',
        price: 499,
        comparePrice: 699,
        costPrice: 200,
        images: JSON.stringify(['/products/hairoil-1.jpg']),
        mainImage: '/products/hairoil-1.jpg',
        stock: 300,
        weight: 0.3,
        tags: JSON.stringify(['hair oil', 'coconut', 'natural', 'purecare']),
        isActive: true,
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: false,
        categoryId: catMap['beauty-health'].id,
        brandId: brandMap['purecare'].id,
      },
    }),
    // 11. Sports & Outdoors - Yoga Mat
    prisma.product.create({
      data: {
        name: 'ActiveLife Premium Yoga Mat',
        slug: 'activelife-premium-yoga-mat',
        description: 'Extra thick 8mm yoga mat made from eco-friendly TPE material. Non-slip surface on both sides, perfect for yoga, pilates, and floor exercises. Lightweight and easy to carry with included strap. Available in multiple colors.',
        shortDesc: 'Eco-friendly 8mm yoga mat with non-slip surface',
        sku: 'AL-YMAT-001',
        price: 1499,
        comparePrice: 1999,
        costPrice: 700,
        images: JSON.stringify(['/products/yogamat-1.jpg', '/products/yogamat-2.jpg']),
        mainImage: '/products/yogamat-1.jpg',
        stock: 120,
        weight: 1.2,
        tags: JSON.stringify(['yoga', 'mat', 'fitness', 'activelife']),
        isActive: true,
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: false,
        categoryId: catMap['sports-outdoors'].id,
        brandId: brandMap['activelife'].id,
      },
    }),
    // 12. Sports & Outdoors - Dumbbell Set
    prisma.product.create({
      data: {
        name: 'ActiveLife Rubber Coated Dumbbell Set',
        slug: 'activelife-dumbbell-set',
        description: 'Professional grade rubber coated dumbbell set (2 x 10kg). Ergonomic chrome handle with rubber grip for comfortable and secure training. Durable rubber coating protects floors and reduces noise.',
        shortDesc: 'Rubber coated 10kg dumbbell pair for home gym',
        sku: 'AL-DB-001',
        price: 2999,
        comparePrice: 3799,
        costPrice: 1800,
        images: JSON.stringify(['/products/dumbbell-1.jpg']),
        mainImage: '/products/dumbbell-1.jpg',
        stock: 40,
        weight: 20,
        tags: JSON.stringify(['dumbbell', 'gym', 'fitness', 'weight']),
        isActive: true,
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: true,
        categoryId: catMap['sports-outdoors'].id,
        brandId: brandMap['activelife'].id,
      },
    }),
    // 13. Books & Stationery - Notebook Set
    prisma.product.create({
      data: {
        name: 'BookWorm Premium Notebook Set',
        slug: 'bookworm-premium-notebook-set',
        description: 'Set of 3 premium A5 notebooks with 120gsm thick paper. Features hardcover, lay-flat binding, and ribbon bookmark. Dotted grid pattern perfect for bullet journaling, note-taking, and sketching.',
        shortDesc: 'Set of 3 premium A5 hardcover notebooks',
        sku: 'BW-NBOOK-001',
        price: 899,
        comparePrice: 1199,
        costPrice: 400,
        images: JSON.stringify(['/products/notebook-1.jpg', '/products/notebook-2.jpg']),
        mainImage: '/products/notebook-1.jpg',
        stock: 250,
        weight: 0.6,
        tags: JSON.stringify(['notebook', 'stationery', 'journal', 'bookworm']),
        isActive: true,
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: false,
        categoryId: catMap['books-stationery'].id,
        brandId: brandMap['bookworm'].id,
      },
    }),
    // 14. Books - Novel
    prisma.product.create({
      data: {
        name: 'BookWorm Bengali Classics Collection',
        slug: 'bookworm-bengali-classics-collection',
        description: 'A curated collection of 5 classic Bengali novels by renowned authors. Includes works by Rabindranath Tagore, Sarat Chandra Chattopadhyay, and more. Beautifully bound hardcover editions perfect for your library.',
        shortDesc: 'Collection of 5 classic Bengali novels - hardcover',
        sku: 'BW-BENG-001',
        price: 1899,
        comparePrice: 2499,
        costPrice: 1000,
        images: JSON.stringify(['/products/books-1.jpg']),
        mainImage: '/products/books-1.jpg',
        stock: 60,
        weight: 2.5,
        tags: JSON.stringify(['books', 'bengali', 'classic', 'literature']),
        isActive: true,
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: false,
        categoryId: catMap['books-stationery'].id,
        brandId: brandMap['bookworm'].id,
      },
    }),
    // 15. Toys & Games - Building Blocks
    prisma.product.create({
      data: {
        name: 'PlayZone Creative Building Blocks Set',
        slug: 'playzone-creative-building-blocks',
        description: '500-piece creative building blocks set for kids ages 4+. Develops creativity, motor skills, and spatial awareness. Compatible with major building block brands. Includes instruction booklet with 20+ design ideas.',
        shortDesc: '500-piece building blocks set for creative play',
        sku: 'PZ-BLOCK-001',
        price: 2499,
        comparePrice: 3199,
        costPrice: 1200,
        images: JSON.stringify(['/products/blocks-1.jpg', '/products/blocks-2.jpg']),
        mainImage: '/products/blocks-1.jpg',
        stock: 80,
        weight: 1.5,
        tags: JSON.stringify(['blocks', 'toys', 'kids', 'educational']),
        isActive: true,
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: true,
        categoryId: catMap['toys-games'].id,
        brandId: brandMap['playzone'].id,
      },
    }),
    // 16. Toys - Board Game
    prisma.product.create({
      data: {
        name: 'PlayZone Family Board Game Night Bundle',
        slug: 'playzone-family-board-game-bundle',
        description: 'Bundle of 3 popular family board games: Strategy Quest, Word Master, and Number Puzzle. Perfect for family game nights! Suitable for 2-6 players, ages 8+.',
        shortDesc: '3 family board games bundle for game night',
        sku: 'PZ-BOARD-001',
        price: 1799,
        comparePrice: 2399,
        costPrice: 800,
        images: JSON.stringify(['/products/boardgame-1.jpg']),
        mainImage: '/products/boardgame-1.jpg',
        stock: 45,
        weight: 1.8,
        tags: JSON.stringify(['board game', 'family', 'toys', 'playzone']),
        isActive: true,
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: false,
        categoryId: catMap['toys-games'].id,
        brandId: brandMap['playzone'].id,
      },
    }),
    // 17. Food & Groceries - Tea
    prisma.product.create({
      data: {
        name: 'FreshMart Premium CTC Tea',
        slug: 'freshmart-premium-ctc-tea',
        description: 'Premium quality CTC tea sourced from the finest tea gardens of Sylhet. Rich aroma and full-bodied flavor perfect for traditional Bangladeshi cha. 500g pack for lasting freshness.',
        shortDesc: 'Premium Sylhet CTC tea - 500g pack',
        sku: 'FM-TEA-001',
        price: 399,
        comparePrice: 499,
        costPrice: 220,
        images: JSON.stringify(['/products/tea-1.jpg']),
        mainImage: '/products/tea-1.jpg',
        stock: 500,
        weight: 0.5,
        tags: JSON.stringify(['tea', 'grocery', 'ctc', 'sylhet']),
        isActive: true,
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: true,
        categoryId: catMap['food-groceries'].id,
        brandId: brandMap['freshmart'].id,
      },
    }),
    // 18. Food & Groceries - Honey
    prisma.product.create({
      data: {
        name: 'FreshMart Sundarbans Pure Honey',
        slug: 'freshmart-sundarbans-pure-honey',
        description: '100% pure honey harvested from the Sundarbans mangrove forest. Rich in antioxidants and natural enzymes. No added sugar or preservatives. 500ml glass jar.',
        shortDesc: 'Pure Sundarbans honey - 500ml glass jar',
        sku: 'FM-HONEY-001',
        price: 799,
        comparePrice: 999,
        costPrice: 450,
        images: JSON.stringify(['/products/honey-1.jpg']),
        mainImage: '/products/honey-1.jpg',
        stock: 150,
        weight: 0.7,
        tags: JSON.stringify(['honey', 'natural', 'sundarbans', 'organic']),
        isActive: true,
        isFeatured: true,
        isNewArrival: false,
        isBestSeller: false,
        categoryId: catMap['food-groceries'].id,
        brandId: brandMap['freshmart'].id,
      },
    }),
    // 19. Jewelry & Accessories - Gold Necklace
    prisma.product.create({
      data: {
        name: 'GemCraft 22K Gold Plated Necklace Set',
        slug: 'gemcraft-gold-plated-necklace-set',
        description: 'Elegant 22K gold plated necklace set with matching earrings. Features intricate floral design with crystal accents. Perfect for parties and special occasions. Comes in a beautiful gift box. Hypoallergenic and tarnish-resistant.',
        shortDesc: '22K gold plated necklace set with crystal accents',
        sku: 'GC-NECK-001',
        price: 3499,
        comparePrice: 4999,
        costPrice: 1500,
        images: JSON.stringify(['/products/necklace-1.jpg', '/products/necklace-2.jpg']),
        mainImage: '/products/necklace-1.jpg',
        stock: 35,
        weight: 0.04,
        tags: JSON.stringify(['necklace', 'gold', 'jewelry', 'gemcraft']),
        isActive: true,
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: false,
        categoryId: catMap['jewelry-accessories'].id,
        brandId: brandMap['gemcraft'].id,
      },
    }),
    // 20. Jewelry - Watch
    prisma.product.create({
      data: {
        name: 'GemCraft Minimalist Leather Watch',
        slug: 'gemcraft-minimalist-leather-watch',
        description: 'Sleek minimalist watch with genuine leather strap and Japanese quartz movement. Water resistant up to 30m. Features a clean white dial with rose gold markers. Perfect for both casual and formal occasions.',
        shortDesc: 'Minimalist leather watch with Japanese quartz movement',
        sku: 'GC-WATCH-001',
        price: 4999,
        comparePrice: 6499,
        costPrice: 2200,
        images: JSON.stringify(['/products/watch-1.jpg', '/products/watch-2.jpg']),
        mainImage: '/products/watch-1.jpg',
        stock: 25,
        weight: 0.08,
        tags: JSON.stringify(['watch', 'leather', 'minimalist', 'gemcraft']),
        isActive: true,
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: true,
        categoryId: catMap['jewelry-accessories'].id,
        brandId: brandMap['gemcraft'].id,
      },
    }),
    // 21. Automotive - Car Phone Mount
    prisma.product.create({
      data: {
        name: 'AutoPro Magnetic Car Phone Mount',
        slug: 'autopro-magnetic-car-phone-mount',
        description: 'Universal magnetic car phone mount with 360-degree rotation. Strong N52 magnets hold your phone securely even on bumpy roads. Easy one-hand operation. Compatible with all smartphones. Dashboard and air vent mounting options included.',
        shortDesc: 'Universal magnetic phone mount with 360° rotation',
        sku: 'AP-MOUNT-001',
        price: 699,
        comparePrice: 999,
        costPrice: 250,
        images: JSON.stringify(['/products/phonemount-1.jpg']),
        mainImage: '/products/phonemount-1.jpg',
        stock: 200,
        weight: 0.15,
        tags: JSON.stringify(['car mount', 'phone', 'magnetic', 'autopro']),
        isActive: true,
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: false,
        categoryId: catMap['automotive'].id,
        brandId: brandMap['autopro'].id,
      },
    }),
    // 22. Automotive - Car Vacuum
    prisma.product.create({
      data: {
        name: 'AutoPro Portable Car Vacuum Cleaner',
        slug: 'autopro-portable-car-vacuum',
        description: 'Powerful 120W portable car vacuum cleaner with HEPA filter. Compact design fits in any car compartment. Includes multiple attachments for deep cleaning. 5m power cord for easy reach.',
        shortDesc: '120W portable car vacuum with HEPA filter',
        sku: 'AP-VAC-001',
        price: 1599,
        comparePrice: 2199,
        costPrice: 750,
        images: JSON.stringify(['/products/vacuum-1.jpg']),
        mainImage: '/products/vacuum-1.jpg',
        stock: 60,
        weight: 1.2,
        tags: JSON.stringify(['vacuum', 'car', 'cleaning', 'autopro']),
        isActive: true,
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: false,
        categoryId: catMap['automotive'].id,
        brandId: brandMap['autopro'].id,
      },
    }),
    // 23. Electronics - Smart Watch
    prisma.product.create({
      data: {
        name: 'TechVision SmartWatch X1',
        slug: 'techvision-smartwatch-x1',
        description: 'Advanced smartwatch with 1.4-inch AMOLED display, heart rate monitor, SpO2 sensor, GPS tracking, and 14-day battery life. 100+ sport modes and IP68 water resistance. Compatible with Android and iOS.',
        shortDesc: 'Feature-packed smartwatch with 14-day battery',
        sku: 'TV-SW-X1-001',
        price: 6999,
        comparePrice: 8999,
        costPrice: 3500,
        images: JSON.stringify(['/products/smartwatch-1.jpg', '/products/smartwatch-2.jpg']),
        mainImage: '/products/smartwatch-1.jpg',
        stock: 70,
        weight: 0.045,
        tags: JSON.stringify(['smartwatch', 'fitness', 'techvision', 'gps']),
        isActive: true,
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: true,
        categoryId: catMap['electronics'].id,
        brandId: brandMap['techvision'].id,
        vendorId: vendorProfile.id,
      },
    }),
    // 24. Home & Living - Bedsheet
    prisma.product.create({
      data: {
        name: 'HomeGlow Egyptian Cotton Bedsheet Set',
        slug: 'homeglow-egyptian-cotton-bedsheet',
        description: 'Luxurious 400-thread-count Egyptian cotton bedsheet set. Includes 1 flat sheet, 1 fitted sheet, and 2 pillowcases. Silky smooth feel gets softer with every wash. Available in King and Queen sizes.',
        shortDesc: '400-thread-count Egyptian cotton bedsheet set',
        sku: 'HG-BSHEET-001',
        price: 3999,
        comparePrice: 5499,
        costPrice: 2000,
        images: JSON.stringify(['/products/bedsheet-1.jpg', '/products/bedsheet-2.jpg']),
        mainImage: '/products/bedsheet-1.jpg',
        stock: 60,
        weight: 2.0,
        tags: JSON.stringify(['bedsheet', 'cotton', 'bedding', 'homeglow']),
        isActive: true,
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: false,
        categoryId: catMap['home-living'].id,
        brandId: brandMap['homeglow'].id,
      },
    }),
    // 25. Food - Spices
    prisma.product.create({
      data: {
        name: 'FreshMart Premium Spice Collection',
        slug: 'freshmart-premium-spice-collection',
        description: 'A collection of 8 essential Bangladeshi spices in premium packaging. Includes turmeric, cumin, coriander, red chili, garam masala, black pepper, cinnamon, and cardamom. 100% pure, no artificial colors or preservatives.',
        shortDesc: '8 essential Bangladeshi spices - pure and premium',
        sku: 'FM-SPICE-001',
        price: 599,
        comparePrice: 799,
        costPrice: 280,
        images: JSON.stringify(['/products/spices-1.jpg']),
        mainImage: '/products/spices-1.jpg',
        stock: 300,
        weight: 0.8,
        tags: JSON.stringify(['spices', 'cooking', 'bangladeshi', 'grocery']),
        isActive: true,
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: false,
        categoryId: catMap['food-groceries'].id,
        brandId: brandMap['freshmart'].id,
      },
    }),
  ]);

  console.log(`✅ Created ${products.length} products`);

  // ============ PRODUCT VARIATIONS ============
  // Shirt variations (colors/sizes)
  const shirt = products[3]; // StyleHub Premium Cotton Shirt
  await prisma.productVariation.createMany({
    data: [
      { productId: shirt.id, sku: 'SH-SHIRT-W-S', price: 2499, comparePrice: 3299, stock: 30, attributes: JSON.stringify({ color: 'White', size: 'S' }) },
      { productId: shirt.id, sku: 'SH-SHIRT-W-M', price: 2499, comparePrice: 3299, stock: 40, attributes: JSON.stringify({ color: 'White', size: 'M' }) },
      { productId: shirt.id, sku: 'SH-SHIRT-W-L', price: 2499, comparePrice: 3299, stock: 35, attributes: JSON.stringify({ color: 'White', size: 'L' }) },
      { productId: shirt.id, sku: 'SH-SHIRT-W-XL', price: 2699, comparePrice: 3499, stock: 25, attributes: JSON.stringify({ color: 'White', size: 'XL' }) },
      { productId: shirt.id, sku: 'SH-SHIRT-B-S', price: 2499, comparePrice: 3299, stock: 20, attributes: JSON.stringify({ color: 'Blue', size: 'S' }) },
      { productId: shirt.id, sku: 'SH-SHIRT-B-M', price: 2499, comparePrice: 3299, stock: 35, attributes: JSON.stringify({ color: 'Blue', size: 'M' }) },
      { productId: shirt.id, sku: 'SH-SHIRT-B-L', price: 2499, comparePrice: 3299, stock: 30, attributes: JSON.stringify({ color: 'Blue', size: 'L' }) },
      { productId: shirt.id, sku: 'SH-SHIRT-B-XL', price: 2699, comparePrice: 3499, stock: 20, attributes: JSON.stringify({ color: 'Blue', size: 'XL' }) },
    ],
  });

  // Sneakers variations (sizes)
  const sneakers = products[5]; // StyleHub Urban Runner Sneakers
  await prisma.productVariation.createMany({
    data: [
      { productId: sneakers.id, sku: 'SH-SNEAK-40', price: 3999, comparePrice: 4999, stock: 20, attributes: JSON.stringify({ size: '40', color: 'Black' }) },
      { productId: sneakers.id, sku: 'SH-SNEAK-42', price: 3999, comparePrice: 4999, stock: 25, attributes: JSON.stringify({ size: '42', color: 'Black' }) },
      { productId: sneakers.id, sku: 'SH-SNEAK-44', price: 3999, comparePrice: 4999, stock: 15, attributes: JSON.stringify({ size: '44', color: 'Black' }) },
      { productId: sneakers.id, sku: 'SH-SNEAK-40-W', price: 4299, comparePrice: 5299, stock: 18, attributes: JSON.stringify({ size: '40', color: 'White' }) },
      { productId: sneakers.id, sku: 'SH-SNEAK-42-W', price: 4299, comparePrice: 5299, stock: 22, attributes: JSON.stringify({ size: '42', color: 'White' }) },
    ],
  });

  // Yoga mat variations (colors)
  const yogaMat = products[10]; // ActiveLife Premium Yoga Mat
  await prisma.productVariation.createMany({
    data: [
      { productId: yogaMat.id, sku: 'AL-YMAT-PUR', price: 1499, comparePrice: 1999, stock: 40, attributes: JSON.stringify({ color: 'Purple' }) },
      { productId: yogaMat.id, sku: 'AL-YMAT-BLU', price: 1499, comparePrice: 1999, stock: 40, attributes: JSON.stringify({ color: 'Blue' }) },
      { productId: yogaMat.id, sku: 'AL-YMAT-GRN', price: 1499, comparePrice: 1999, stock: 30, attributes: JSON.stringify({ color: 'Green' }) },
    ],
  });

  console.log('✅ Created product variations');

  // ============ PRODUCT ATTRIBUTES ============
  const smartphone = products[0];
  await prisma.productAttribute.createMany({
    data: [
      { productId: smartphone.id, name: 'Display', value: '6.7" AMOLED' },
      { productId: smartphone.id, name: 'Processor', value: 'Snapdragon 8 Gen 2' },
      { productId: smartphone.id, name: 'RAM', value: '12GB' },
      { productId: smartphone.id, name: 'Storage', value: '256GB' },
      { productId: smartphone.id, name: 'Camera', value: '108MP + 12MP + 8MP' },
      { productId: smartphone.id, name: 'Battery', value: '5000mAh' },
      { productId: smartphone.id, name: 'OS', value: 'Android 14' },
    ],
  });

  const laptop = products[1];
  await prisma.productAttribute.createMany({
    data: [
      { productId: laptop.id, name: 'Display', value: '14" 2K IPS' },
      { productId: laptop.id, name: 'Processor', value: 'Intel Core i7-1365U' },
      { productId: laptop.id, name: 'RAM', value: '16GB DDR5' },
      { productId: laptop.id, name: 'Storage', value: '512GB NVMe SSD' },
      { productId: laptop.id, name: 'Battery', value: '65Wh' },
      { productId: laptop.id, name: 'Weight', value: '1.4 kg' },
    ],
  });

  console.log('✅ Created product attributes');

  // ============ FLASH DEALS ============
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  await prisma.flashDeal.createMany({
    data: [
      {
        productId: products[0].id, // TechVision Pro 15 Smartphone
        discountPercent: 15,
        startDate: now,
        endDate: nextWeek,
        maxQuantity: 20,
        soldQuantity: 8,
        isActive: true,
      },
      {
        productId: products[2].id, // TechVision AirPods Pro
        discountPercent: 30,
        startDate: now,
        endDate: tomorrow,
        maxQuantity: 50,
        soldQuantity: 35,
        isActive: true,
      },
      {
        productId: products[4].id, // StyleHub Silk Saree
        discountPercent: 25,
        startDate: now,
        endDate: nextWeek,
        maxQuantity: 30,
        soldQuantity: 12,
        isActive: true,
      },
      {
        productId: products[22].id, // TechVision SmartWatch X1
        discountPercent: 20,
        startDate: now,
        endDate: nextWeek,
        maxQuantity: 25,
        soldQuantity: 10,
        isActive: true,
      },
    ],
  });

  console.log('✅ Created flash deals');

  // ============ COUPONS ============
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  await prisma.coupon.createMany({
    data: [
      {
        code: 'WELCOME10',
        type: 'percentage',
        value: 10,
        minOrderAmount: 1000,
        maxDiscount: 2000,
        usageLimit: 100,
        usedCount: 23,
        perUserLimit: 1,
        startDate: now,
        endDate: nextMonth,
        isActive: true,
      },
      {
        code: 'SAVE20',
        type: 'percentage',
        value: 20,
        minOrderAmount: 3000,
        maxDiscount: 5000,
        usageLimit: 50,
        usedCount: 8,
        perUserLimit: 2,
        startDate: now,
        endDate: nextMonth,
        isActive: true,
      },
      {
        code: 'FREESHIP',
        type: 'fixed',
        value: 0,
        minOrderAmount: 5000,
        usageLimit: 200,
        usedCount: 45,
        perUserLimit: 3,
        startDate: now,
        endDate: nextMonth,
        isActive: true,
      },
      {
        code: 'FIRSTORDER',
        type: 'percentage',
        value: 15,
        minOrderAmount: 2000,
        maxDiscount: 3000,
        usageLimit: 500,
        usedCount: 112,
        perUserLimit: 1,
        startDate: now,
        endDate: nextMonth,
        isActive: true,
      },
    ],
  });

  console.log('✅ Created coupons');

  // ============ SHIPPING ZONES & METHODS ============
  const bdZone = await prisma.shippingZone.create({
    data: {
      name: 'Bangladesh',
      regions: JSON.stringify(['BD']),
      isActive: true,
    },
  });

  await prisma.shippingMethod.createMany({
    data: [
      {
        zoneId: bdZone.id,
        name: 'Standard Delivery',
        type: 'flat_rate',
        cost: 80,
        estimatedDays: '3-5 business days',
        isActive: true,
      },
      {
        zoneId: bdZone.id,
        name: 'Express Delivery',
        type: 'flat_rate',
        cost: 150,
        estimatedDays: '1-2 business days',
        isActive: true,
      },
      {
        zoneId: bdZone.id,
        name: 'Free Shipping',
        type: 'price_based',
        cost: 0,
        minOrderAmount: 5000,
        estimatedDays: '3-5 business days',
        isActive: true,
      },
    ],
  });

  console.log('✅ Created shipping zones & methods');

  // ============ ORDERS ============
  const ordersData = [
    {
      orderNumber: 'ORD-2024-001',
      userId: customer.id,
      status: 'delivered',
      subtotal: 48998,
      discountAmount: 4900,
      shippingCost: 0,
      taxAmount: 0,
      totalAmount: 44098,
      shippingMethod: 'Free Shipping',
      trackingNumber: 'BD123456789',
      shippedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      deliveredAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      paymentMethod: 'bkash',
      paymentStatus: 'paid',
      paidAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      transactionId: 'BK123456789',
      billingAddress: JSON.stringify({ firstName: 'Rahim', lastName: 'Ahmed', phone: '+8801712000000', street: '123 Gulshan Avenue', city: 'Dhaka', state: 'Dhaka', zipCode: '1212', country: 'Bangladesh' }),
      shippingAddress: JSON.stringify({ firstName: 'Rahim', lastName: 'Ahmed', phone: '+8801712000000', street: '123 Gulshan Avenue', city: 'Dhaka', state: 'Dhaka', zipCode: '1212', country: 'Bangladesh' }),
      couponCode: 'SAVE20',
      items: [
        { productId: products[0].id, productName: 'TechVision Pro 15 Smartphone', productSku: 'TV-PRO15-001', productImage: '/products/smartphone-1.jpg', quantity: 1, unitPrice: 45999, totalPrice: 45999 },
        { productId: products[2].id, productName: 'TechVision AirPods Pro', productSku: 'TV-AP-PRO-001', productImage: '/products/earbuds-1.jpg', quantity: 1, unitPrice: 8999, totalPrice: 8999 },
      ],
    },
    {
      orderNumber: 'ORD-2024-002',
      userId: customer.id,
      status: 'shipped',
      subtotal: 6498,
      discountAmount: 0,
      shippingCost: 80,
      taxAmount: 0,
      totalAmount: 6578,
      shippingMethod: 'Standard Delivery',
      trackingNumber: 'BD987654321',
      shippedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      paymentMethod: 'nagad',
      paymentStatus: 'paid',
      paidAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      transactionId: 'NG987654321',
      billingAddress: JSON.stringify({ firstName: 'Rahim', lastName: 'Ahmed', phone: '+8801712000000', street: '123 Gulshan Avenue', city: 'Dhaka', state: 'Dhaka', zipCode: '1212', country: 'Bangladesh' }),
      shippingAddress: JSON.stringify({ firstName: 'Rahim', lastName: 'Ahmed', phone: '+8801712000000', street: '456 Motijheel C/A', city: 'Dhaka', state: 'Dhaka', zipCode: '1223', country: 'Bangladesh' }),
      items: [
        { productId: products[3].id, productName: 'StyleHub Premium Cotton Shirt', productSku: 'SH-SHIRT-001', productImage: '/products/shirt-1.jpg', quantity: 2, unitPrice: 2499, totalPrice: 4998 },
        { productId: products[8].id, productName: 'PureCare Vitamin C Brightening Cream', productSku: 'PC-VC-CREAM-001', productImage: '/products/cream-1.jpg', quantity: 1, unitPrice: 1299, totalPrice: 1299 },
      ],
    },
    {
      orderNumber: 'ORD-2024-003',
      userId: customer2.id,
      status: 'processing',
      subtotal: 24999,
      discountAmount: 2500,
      shippingCost: 0,
      taxAmount: 0,
      totalAmount: 22499,
      shippingMethod: 'Free Shipping',
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      billingAddress: JSON.stringify({ firstName: 'Fatima', lastName: 'Begum', phone: '+8801714000000', street: '789 Dhanmondi Road', city: 'Dhaka', state: 'Dhaka', zipCode: '1205', country: 'Bangladesh' }),
      shippingAddress: JSON.stringify({ firstName: 'Fatima', lastName: 'Begum', phone: '+8801714000000', street: '789 Dhanmondi Road', city: 'Dhaka', state: 'Dhaka', zipCode: '1205', country: 'Bangladesh' }),
      couponCode: 'WELCOME10',
      items: [
        { productId: products[6].id, productName: 'HomeGlow 3-Seater Fabric Sofa', productSku: 'HG-SOFA-001', productImage: '/products/sofa-1.jpg', quantity: 1, unitPrice: 24999, totalPrice: 24999 },
      ],
    },
    {
      orderNumber: 'ORD-2024-004',
      userId: customer2.id,
      status: 'pending',
      subtotal: 5498,
      discountAmount: 0,
      shippingCost: 80,
      taxAmount: 0,
      totalAmount: 5578,
      shippingMethod: 'Standard Delivery',
      paymentMethod: 'bkash',
      paymentStatus: 'pending',
      billingAddress: JSON.stringify({ firstName: 'Fatima', lastName: 'Begum', phone: '+8801714000000', street: '789 Dhanmondi Road', city: 'Dhaka', state: 'Dhaka', zipCode: '1205', country: 'Bangladesh' }),
      shippingAddress: JSON.stringify({ firstName: 'Fatima', lastName: 'Begum', phone: '+8801714000000', street: '789 Dhanmondi Road', city: 'Dhaka', state: 'Dhaka', zipCode: '1205', country: 'Bangladesh' }),
      items: [
        { productId: products[18].id, productName: 'GemCraft 22K Gold Plated Necklace Set', productSku: 'GC-NECK-001', productImage: '/products/necklace-1.jpg', quantity: 1, unitPrice: 3499, totalPrice: 3499 },
        { productId: products[9].id, productName: 'PureCare Coconut Hair Oil', productSku: 'PC-HOIL-001', productImage: '/products/hairoil-1.jpg', quantity: 4, unitPrice: 499, totalPrice: 1996 },
      ],
    },
    {
      orderNumber: 'ORD-2024-005',
      userId: customer.id,
      status: 'completed',
      subtotal: 11498,
      discountAmount: 0,
      shippingCost: 150,
      taxAmount: 0,
      totalAmount: 11648,
      shippingMethod: 'Express Delivery',
      trackingNumber: 'BD555666777',
      shippedAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      deliveredAt: new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000),
      paymentMethod: 'stripe',
      paymentStatus: 'paid',
      paidAt: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000),
      transactionId: 'ST555666777',
      billingAddress: JSON.stringify({ firstName: 'Rahim', lastName: 'Ahmed', phone: '+8801712000000', street: '123 Gulshan Avenue', city: 'Dhaka', state: 'Dhaka', zipCode: '1212', country: 'Bangladesh' }),
      shippingAddress: JSON.stringify({ firstName: 'Rahim', lastName: 'Ahmed', phone: '+8801712000000', street: '123 Gulshan Avenue', city: 'Dhaka', state: 'Dhaka', zipCode: '1212', country: 'Bangladesh' }),
      items: [
        { productId: products[11].id, productName: 'ActiveLife Rubber Coated Dumbbell Set', productSku: 'AL-DB-001', productImage: '/products/dumbbell-1.jpg', quantity: 1, unitPrice: 2999, totalPrice: 2999 },
        { productId: products[22].id, productName: 'TechVision SmartWatch X1', productSku: 'TV-SW-X1-001', productImage: '/products/smartwatch-1.jpg', quantity: 1, unitPrice: 6999, totalPrice: 6999 },
        { productId: products[10].id, productName: 'ActiveLife Premium Yoga Mat', productSku: 'AL-YMAT-001', productImage: '/products/yogamat-1.jpg', quantity: 1, unitPrice: 1499, totalPrice: 1499 },
      ],
    },
    {
      orderNumber: 'ORD-2024-006',
      userId: customer2.id,
      status: 'cancelled',
      subtotal: 3199,
      discountAmount: 0,
      shippingCost: 80,
      taxAmount: 0,
      totalAmount: 3279,
      shippingMethod: 'Standard Delivery',
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      adminNotes: 'Customer requested cancellation',
      billingAddress: JSON.stringify({ firstName: 'Fatima', lastName: 'Begum', phone: '+8801714000000', street: '789 Dhanmondi Road', city: 'Dhaka', state: 'Dhaka', zipCode: '1205', country: 'Bangladesh' }),
      shippingAddress: JSON.stringify({ firstName: 'Fatima', lastName: 'Begum', phone: '+8801714000000', street: '789 Dhanmondi Road', city: 'Dhaka', state: 'Dhaka', zipCode: '1205', country: 'Bangladesh' }),
      items: [
        { productId: products[14].id, productName: 'PlayZone Creative Building Blocks Set', productSku: 'PZ-BLOCK-001', productImage: '/products/blocks-1.jpg', quantity: 1, unitPrice: 2499, totalPrice: 2499 },
        { productId: products[16].id, productName: 'FreshMart Premium CTC Tea', productSku: 'FM-TEA-001', productImage: '/products/tea-1.jpg', quantity: 1, unitPrice: 399, totalPrice: 399 },
      ],
    },
  ];

  for (const orderData of ordersData) {
    const { items, ...orderInfo } = orderData;
    const order = await prisma.order.create({
      data: {
        ...orderInfo,
        items: {
          create: items.map(item => ({
            ...item,
            productId: item.productId,
          })),
        },
      },
    });

    // Create status history for each order
    await prisma.orderStatusHistory.createMany({
      data: [
        { orderId: order.id, status: 'pending', comment: 'Order placed', updatedBy: order.userId },
        ...(order.status !== 'pending' ? [{ orderId: order.id, status: 'processing', comment: 'Order is being processed', updatedBy: 'system' }] : []),
        ...(order.status === 'shipped' || order.status === 'delivered' || order.status === 'completed' ? [{ orderId: order.id, status: 'confirmed', comment: 'Order confirmed', updatedBy: 'system' }] : []),
        ...(order.status === 'shipped' || order.status === 'delivered' || order.status === 'completed' ? [{ orderId: order.id, status: 'shipped', comment: 'Order shipped', updatedBy: 'system' }] : []),
        ...(order.status === 'delivered' || order.status === 'completed' ? [{ orderId: order.id, status: order.status, comment: `Order ${order.status}`, updatedBy: 'system' }] : []),
        ...(order.status === 'cancelled' ? [{ orderId: order.id, status: 'cancelled', comment: 'Order cancelled', updatedBy: 'system' }] : []),
      ],
    });
  }

  console.log('✅ Created orders');

  // ============ REVIEWS ============
  const reviewsData = [
    { productId: products[0].id, userId: customer.id, rating: 5, title: 'Best smartphone I have ever used!', comment: 'The camera quality is amazing and the battery lasts all day. Highly recommend this phone to anyone looking for a premium experience.', isVerified: true, isApproved: true, helpfulCount: 15 },
    { productId: products[0].id, userId: customer2.id, rating: 4, title: 'Great phone, minor issues', comment: 'Overall a great phone with excellent display and performance. The only issue is it gets slightly warm during heavy gaming. Still a solid choice.', isVerified: true, isApproved: true, helpfulCount: 8 },
    { productId: products[1].id, userId: customer.id, rating: 5, title: 'Perfect for work', comment: 'Lightweight, powerful, and the battery lasts through my entire workday. The 2K display is gorgeous. Best laptop for the price.', isVerified: true, isApproved: true, helpfulCount: 12 },
    { productId: products[2].id, userId: customer2.id, rating: 4, title: 'Good sound quality', comment: 'The noise cancellation is top-notch and the sound quality is impressive. Wish the bass was a bit stronger though. Comfortable for long listening sessions.', isVerified: true, isApproved: true, helpfulCount: 6 },
    { productId: products[3].id, userId: customer.id, rating: 5, title: 'Excellent quality shirt', comment: 'The cotton quality is superb and the fit is perfect. I ordered 3 more in different colors after trying this one. Great value for money!', isVerified: true, isApproved: true, helpfulCount: 10 },
    { productId: products[4].id, userId: customer2.id, rating: 5, title: 'Stunning saree!', comment: 'The silk quality is amazing and the golden thread work is intricate and beautiful. Got so many compliments at the wedding. Worth every taka!', isVerified: true, isApproved: true, helpfulCount: 20 },
    { productId: products[8].id, userId: customer.id, rating: 4, title: 'Good for daily use', comment: 'I have been using this cream for a month now and can see visible improvement in my skin tone. The only downside is the packaging could be better.', isVerified: true, isApproved: true, helpfulCount: 7 },
    { productId: products[11].id, userId: customer.id, rating: 5, title: 'Solid build quality', comment: 'These dumbbells are well-built with a comfortable grip. The rubber coating is durable and protects the floor. Great for home workouts.', isVerified: true, isApproved: true, helpfulCount: 9 },
    { productId: products[22].id, userId: customer2.id, rating: 5, title: 'Best budget smartwatch', comment: 'Incredible value for money! The battery lasts 12+ days on a single charge. The health tracking features are accurate and the display is bright and clear.', isVerified: true, isApproved: true, helpfulCount: 18 },
    { productId: products[14].id, userId: customer.id, rating: 4, title: 'Kids love it', comment: 'My children spend hours building different structures. The blocks are good quality and fit well together. The instruction booklet is helpful for beginners.', isVerified: true, isApproved: true, helpfulCount: 5 },
    { productId: products[6].id, userId: customer2.id, rating: 4, title: 'Comfortable and stylish', comment: 'The sofa looks great in my living room. The cushion firmness is just right. Delivery was smooth and the assembly was easy with the included tools.', isVerified: true, isApproved: true, helpfulCount: 11 },
    { productId: products[19].id, userId: customer.id, rating: 5, title: 'Beautiful necklace set', comment: 'The design is elegant and the gold plating looks authentic. The crystal accents add a nice sparkle. Comes in a nice gift box too!', isVerified: true, isApproved: true, helpfulCount: 14 },
  ];

  for (const review of reviewsData) {
    await prisma.review.create({ data: review });
  }

  console.log('✅ Created reviews');

  // ============ BLOG CATEGORIES & POSTS ============
  const blogCat1 = await prisma.blogCategory.create({
    data: {
      name: 'Shopping Tips',
      slug: 'shopping-tips',
      description: 'Tips and tricks for smart shopping in Bangladesh',
    },
  });

  const blogCat2 = await prisma.blogCategory.create({
    data: {
      name: 'Tech News',
      slug: 'tech-news',
      description: 'Latest technology news and reviews',
    },
  });

  await prisma.blogPost.createMany({
    data: [
      {
        title: '10 Smart Shopping Tips to Save Money in Bangladesh',
        slug: 'smart-shopping-tips-bangladesh',
        content: `<h2>Smart Shopping in Bangladesh</h2>
<p>Shopping smart is not just about finding the lowest price—it is about getting the best value for your money. Here are 10 tips to help you shop smarter in Bangladesh.</p>

<h3>1. Compare Prices Online</h3>
<p>Before making any purchase, take a few minutes to compare prices across different online stores. You might be surprised at the price differences for the same product.</p>

<h3>2. Use Coupon Codes</h3>
<p>Many online stores in Bangladesh offer coupon codes that can save you significant amounts. Look for codes like WELCOME10 for first-time buyers.</p>

<h3>3. Shop During Sales</h3>
<p>Major sales events like Eid sales, Pohela Boishakh sales, and Black Friday deals offer the best discounts of the year.</p>

<h3>4. Sign Up for Newsletters</h3>
<p>Stores often send exclusive deals to their newsletter subscribers. This is an easy way to stay updated on the latest offers.</p>

<h3>5. Check Return Policies</h3>
<p>Always check the return and exchange policies before buying. This is especially important for clothing and electronics.</p>

<h3>6. Read Reviews</h3>
<p>Customer reviews are invaluable for making informed decisions. Pay attention to verified purchase reviews for the most reliable feedback.</p>

<h3>7. Consider Total Cost</h3>
<p>Don't forget to factor in shipping costs, taxes, and any additional fees when comparing prices.</p>

<h3>8. Use Mobile Payment Methods</h3>
<p>Services like bKash and Nagad often have cashback offers that can save you extra money on your purchases.</p>

<h3>9. Buy in Bulk for Essentials</h3>
<p>For household essentials and groceries, buying in bulk can save you money in the long run.</p>

<h3>10. Follow Your Favorite Brands</h3>
<p>Following brands on social media can help you stay updated on flash sales and limited-time offers.</p>`,
        excerpt: 'Learn how to save money while shopping online in Bangladesh with these practical tips and tricks.',
        featuredImage: '/blog/shopping-tips.jpg',
        authorId: admin.id,
        categoryId: blogCat1.id,
        tags: JSON.stringify(['shopping', 'tips', 'bangladesh', 'savings']),
        status: 'published',
        publishedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
        viewCount: 342,
      },
      {
        title: 'TechVision Pro 15 Review: The Best Smartphone of 2024?',
        slug: 'techvision-pro-15-review',
        content: `<h2>TechVision Pro 15: A Complete Review</h2>
<p>We spent two weeks with the TechVision Pro 15 to bring you this comprehensive review. Is it really the best smartphone of 2024? Let's find out.</p>

<h3>Design and Build</h3>
<p>The TechVision Pro 15 features a sleek aluminum frame with Gorilla Glass Victus on both sides. At just 7.6mm thin and 195g, it feels premium in hand.</p>

<h3>Display</h3>
<p>The 6.7-inch AMOLED display with 120Hz refresh rate is simply stunning. Colors are vibrant, blacks are deep, and the brightness is excellent even under direct sunlight.</p>

<h3>Camera Performance</h3>
<p>The 108MP main camera captures stunning details. The night mode is impressive, and the ultra-wide lens offers minimal distortion. Video recording up to 8K is a nice bonus.</p>

<h3>Performance</h3>
<p>Powered by the Snapdragon 8 Gen 2 with 12GB RAM, this phone handles everything you throw at it. Gaming, multitasking, and heavy apps run smoothly without any lag.</p>

<h3>Battery Life</h3>
<p>The 5000mAh battery easily lasts a full day of heavy use. The 67W fast charging gets you from 0 to 100% in just 38 minutes.</p>

<h3>Verdict</h3>
<p>At ৳45,999, the TechVision Pro 15 offers incredible value. It competes with phones that cost significantly more. Highly recommended!</p>`,
        excerpt: 'Our in-depth review of the TechVision Pro 15 smartphone - is it worth the hype?',
        featuredImage: '/blog/phone-review.jpg',
        authorId: admin.id,
        categoryId: blogCat2.id,
        tags: JSON.stringify(['review', 'smartphone', 'techvision', 'tech']),
        status: 'published',
        publishedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
        viewCount: 891,
      },
      {
        title: 'How to Create a Beautiful Home on a Budget',
        slug: 'beautiful-home-on-budget',
        content: `<h2>Creating Your Dream Home Without Breaking the Bank</h2>
<p>Transforming your living space does not have to cost a fortune. With creativity and smart choices, you can create a beautiful home that reflects your personality.</p>

<h3>Start with a Plan</h3>
<p>Before buying anything, create a plan. Decide on your style, color scheme, and budget for each room.</p>

<h3>Invest in Key Pieces</h3>
<p>Spend more on items you use daily like a quality sofa or bed. Save on decorative items that you can always upgrade later.</p>

<h3>Shop Second-Hand</h3>
<p>Bangladesh has amazing second-hand furniture markets. With a little cleaning and some paint, you can find incredible deals.</p>

<h3>DIY Decor</h3>
<p>From wall art to planters, there are countless DIY projects that can add personality to your home at minimal cost.</p>

<h3>Lighting Matters</h3>
<p>Good lighting can completely transform a space. Invest in a few quality lamps and use warm bulbs for a cozy atmosphere.</p>`,
        excerpt: 'Transform your living space without spending a fortune with these budget-friendly home decor tips.',
        featuredImage: '/blog/home-decor.jpg',
        authorId: admin.id,
        categoryId: blogCat1.id,
        tags: JSON.stringify(['home', 'decor', 'budget', 'tips']),
        status: 'published',
        publishedAt: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
        viewCount: 567,
      },
    ],
  });

  console.log('✅ Created blog posts');

  // ============ SETTINGS ============
  await prisma.setting.createMany({
    data: [
      { key: 'store_name', value: 'ShopBD', group: 'general' },
      { key: 'store_tagline', value: 'Bangladesh\'s Premier Online Marketplace', group: 'general' },
      { key: 'store_email', value: 'support@shopbd.com', group: 'general' },
      { key: 'store_phone', value: '+8801700000000', group: 'general' },
      { key: 'store_address', value: 'Gulshan, Dhaka 1212, Bangladesh', group: 'general' },
      { key: 'currency', value: 'BDT', group: 'general' },
      { key: 'currency_symbol', value: '৳', group: 'general' },
      { key: 'tax_rate', value: '0', group: 'general' },
      { key: 'tax_inclusive', value: 'true', group: 'general' },
      { key: 'free_shipping_minimum', value: '5000', group: 'shipping' },
      { key: 'standard_shipping_cost', value: '80', group: 'shipping' },
      { key: 'express_shipping_cost', value: '150', group: 'shipping' },
      { key: 'allow_cod', value: 'true', group: 'payment' },
      { key: 'allow_bkash', value: 'true', group: 'payment' },
      { key: 'allow_nagad', value: 'true', group: 'payment' },
      { key: 'allow_stripe', value: 'true', group: 'payment' },
      { key: 'order_prefix', value: 'ORD', group: 'general' },
      { key: 'products_per_page', value: '12', group: 'general' },
      { key: 'enable_reviews', value: 'true', group: 'general' },
      { key: 'enable_wishlist', value: 'true', group: 'general' },
      { key: 'seo_title', value: 'ShopBD - Online Shopping in Bangladesh', group: 'seo' },
      { key: 'seo_description', value: 'Shop the best products at the lowest prices in Bangladesh. Free delivery, easy returns, and secure payment options.', group: 'seo' },
      { key: 'facebook_url', value: 'https://facebook.com/shopbd', group: 'general' },
      { key: 'instagram_url', value: 'https://instagram.com/shopbd', group: 'general' },
      { key: 'youtube_url', value: 'https://youtube.com/shopbd', group: 'general' },
    ],
  });

  console.log('✅ Created settings');

  // ============ CART ITEMS (demo) ============
  await prisma.cartItem.createMany({
    data: [
      { userId: customer.id, productId: products[5].id, quantity: 1 },
      { userId: customer.id, productId: products[17].id, quantity: 2 },
      { userId: customer2.id, productId: products[0].id, quantity: 1 },
    ],
  });

  console.log('✅ Created cart items');

  // ============ WISHLIST ITEMS (demo) ============
  await prisma.cartItem.createMany({
    data: [
      // (using customer for wishlist below)
    ],
  });

  await prisma.wishlistItem.createMany({
    data: [
      { userId: customer.id, productId: products[1].id },
      { userId: customer.id, productId: products[6].id },
      { userId: customer.id, productId: products[19].id },
      { userId: customer2.id, productId: products[0].id },
      { userId: customer2.id, productId: products[22].id },
    ],
  });

  console.log('✅ Created wishlist items');

  // ============ NOTIFICATIONS (demo) ============
  await prisma.notification.createMany({
    data: [
      { userId: customer.id, title: 'Order Delivered', message: 'Your order ORD-2024-001 has been delivered successfully!', type: 'order', link: '/orders/ORD-2024-001' },
      { userId: customer.id, title: 'Flash Deal Alert!', message: 'TechVision AirPods Pro is on flash sale! 30% off for a limited time.', type: 'promotion', link: '/flash-deals' },
      { userId: customer.id, title: 'Order Shipped', message: 'Your order ORD-2024-002 has been shipped and is on its way.', type: 'order', link: '/orders/ORD-2024-002' },
      { userId: customer2.id, title: 'Welcome to ShopBD!', message: 'Thank you for joining ShopBD. Use code WELCOME10 for 10% off your first order!', type: 'promotion' },
      { userId: customer2.id, title: 'Order Confirmed', message: 'Your order ORD-2024-003 has been confirmed and is being processed.', type: 'order', link: '/orders/ORD-2024-003' },
    ],
  });

  console.log('✅ Created notifications');

  // ============ NEWSLETTER SUBSCRIBERS ============
  await prisma.newsletterSubscriber.createMany({
    data: [
      { email: 'subscriber1@example.com', source: 'footer' },
      { email: 'subscriber2@example.com', source: 'popup' },
      { email: 'subscriber3@example.com', source: 'checkout' },
    ],
  });

  console.log('✅ Created newsletter subscribers');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Demo Accounts:');
  console.log('   Admin:     admin@shopbd.com / password123');
  console.log('   Customer:  customer@shopbd.com / password123');
  console.log('   Vendor:    vendor@shopbd.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
