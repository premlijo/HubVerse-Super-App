import { Category, Product, Address, Coupon, Notification, Order } from './types';

export const initialCategories: Category[] = [
  {
    id: 'flour',
    name: 'Flour & Grains',
    imageUrl: 'https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?auto=format&fit=crop&q=80&w=300',
    description: 'Premium quality flours, maida, and baking grains.'
  },
  {
    id: 'dairy',
    name: 'Dairy & Fats',
    imageUrl: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&q=80&w=300',
    description: 'Amul butters, whipping creams, and baking margarines.'
  },
  {
    id: 'sweets',
    name: 'Sweets & Sugars',
    imageUrl: 'https://images.unsplash.com/photo-1534080391025-a77d018f26e5?auto=format&fit=crop&q=80&w=300',
    description: 'Castor sugar, icing sugar, sprinkles, and cocoa products.'
  },
  {
    id: 'decorations',
    name: 'Decorations',
    imageUrl: 'https://images.unsplash.com/photo-1542444459-db37a5da9d5f?auto=format&fit=crop&q=80&w=300',
    description: 'Toppers, sparklers, fuse balls, and birthday props.'
  },
  {
    id: 'packaging',
    name: 'Packaging',
    imageUrl: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&q=80&w=300',
    description: 'MDF cake bases, display boxes, bags, and stickers.'
  }
];

export const initialProducts: Product[] = [
  {
    id: 'maida_1',
    categoryId: 'flour',
    brand: "Nature's Best",
    name: 'All Purpose Flour (Maida)',
    description: 'Perfect for fluffy sponge cakes, cookies, and standard bread doughs. This high-patent wheat flour is double-refined, ensuring an ultra-fine texture and consistent rise.',
    price: 220,
    discountPrice: 185,
    discountPercent: 16,
    stock: 8,
    weight: '5 kg',
    imageUrl: 'https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?auto=format&fit=crop&q=80&w=400',
    status: 'Low Stock',
    rating: 4.5,
    reviewsCount: 512,
    tags: ['flour', 'premium', 'refined']
  },
  {
    id: 'butter_1',
    categoryId: 'dairy',
    brand: 'Amul',
    name: 'Salted Butter',
    description: 'World-renowned salted cream butter by Amul. Perfect for making rich buttercream icings, flaky pastry sheets, and adding moisture to your signature cookies and sponges.',
    price: 310,
    discountPrice: 275,
    discountPercent: 11,
    stock: 25,
    weight: '500 g',
    imageUrl: 'https://images.unsplash.com/photo-1589984955470-27819ed2c974?auto=format&fit=crop&q=80&w=400',
    status: 'In Stock',
    rating: 4.7,
    reviewsCount: 512,
    tags: ['butter', 'dairy', 'fat']
  },
  {
    id: 'sugar_1',
    categoryId: 'sweets',
    brand: 'Pure Magic',
    name: 'Castor Sugar',
    description: 'Super-fine white castor sugar that dissolves flawlessly into creamy cake batters and light meringues without leaving behind gritty residues.',
    price: 89,
    stock: 50,
    weight: '1 kg',
    imageUrl: 'https://images.unsplash.com/photo-1622484211148-717af99ef43c?auto=format&fit=crop&q=80&w=400',
    status: 'In Stock',
    rating: 4.3,
    reviewsCount: 340,
    tags: ['sugar', 'sweetener', 'fine']
  },
  {
    id: 'cocoa_1',
    categoryId: 'sweets',
    brand: 'Morde',
    name: 'Dark Chocolate Chips',
    description: '70% cocoa dark chocolate chips by Morde. Premium Belgian-style chocolate drops that stay perfectly molten in baked cookies, cupcakes, and chocolate lava delicacies.',
    price: 380,
    discountPrice: 320,
    discountPercent: 16,
    stock: 15,
    weight: '500 g',
    imageUrl: 'https://images.unsplash.com/photo-1548907040-4d42b5212ecb?auto=format&fit=crop&q=80&w=400',
    status: 'In Stock',
    rating: 4.8,
    reviewsCount: 756,
    tags: ['chocolate', 'sweets', 'premium', 'belgian']
  },
  {
    id: 'baking_powder_1',
    categoryId: 'flour',
    brand: 'Weikfield',
    name: 'Baking Powder',
    description: 'Double-acting baking powder that triggers double aeration—one immediately upon mixing batters, and the second while exposed to hot oven temperatures for high raises.',
    price: 55,
    stock: 4,
    weight: '100 g',
    imageUrl: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&q=80&w=400',
    status: 'Low Stock',
    rating: 4.4,
    reviewsCount: 215,
    tags: ['leavener', 'rising', 'baking']
  },
  {
    id: 'cake_base_1',
    categoryId: 'packaging',
    brand: 'Premium MDF',
    name: 'Premium MDF Cake Base (10 inch)',
    description: 'Extremely durable, food-grade water-resistant wood base. Strong enough to support heavy 3-tiered customized cakes without sagging or warping during transport.',
    price: 250,
    discountPrice: 210,
    discountPercent: 16,
    stock: 30,
    weight: 'Pack of 5',
    imageUrl: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&q=80&w=400',
    status: 'In Stock',
    rating: 4.6,
    reviewsCount: 180,
    tags: ['base', 'mdf', 'support']
  },
  {
    id: 'fuse_balls_1',
    categoryId: 'decorations',
    brand: 'Sparkling',
    name: 'Gold Sparkle Fuse Balls',
    description: 'Lustrous, ultra-reflective metallic gold spherical cake toppers. Non-toxic, elegant, and perfect for creating stunning cascading visuals on tier cakes.',
    price: 150,
    discountPrice: 120,
    discountPercent: 20,
    stock: 40,
    weight: 'Pack of 20',
    imageUrl: 'https://images.unsplash.com/photo-1542444459-db37a5da9d5f?auto=format&fit=crop&q=80&w=400',
    status: 'In Stock',
    rating: 4.5,
    reviewsCount: 65,
    tags: ['gold', 'fuseball', 'topper']
  },
  {
    id: 'topper_1',
    categoryId: 'decorations',
    brand: 'Acrylic Art',
    name: 'Acrylic Happy Birthday Topper',
    description: 'Sleek, mirrored acrylic Happy Birthday toppers with sharp geometric scripts. Washable, versatile, and reusable for multiple celebrations.',
    price: 180,
    discountPrice: 150,
    discountPercent: 16,
    stock: 5,
    weight: 'Pack of 10',
    imageUrl: 'https://images.unsplash.com/photo-1535141192574-5d4897c13636?auto=format&fit=crop&q=80&w=400',
    status: 'Low Stock',
    rating: 4.8,
    reviewsCount: 195,
    tags: ['acrylic', 'topper', 'birthday']
  },
  {
    id: 'stickers_1',
    categoryId: 'packaging',
    brand: 'Label Co.',
    name: 'Handmade with Love Stickers',
    description: 'Round, self-adhesive brown kraft paper stickers. Adds a beautifully homey, rustic, and warm touch of professionalism to your bakery packaging sheets and pastry containers.',
    price: 120,
    discountPrice: 99,
    discountPercent: 17,
    stock: 100,
    weight: 'Pack of 100',
    imageUrl: 'https://images.unsplash.com/photo-1589156191108-c762ff4b96ab?auto=format&fit=crop&q=80&w=400',
    status: 'In Stock',
    rating: 4.9,
    reviewsCount: 420,
    tags: ['sticker', 'kraft', 'branding']
  }
];

export const initialAddresses: Address[] = [
  {
    id: 'addr_1',
    name: 'Arjun Sharma',
    mobile: '+91 98765 43210',
    addressLine: '42, Patel Nagar, Sector 7',
    city: 'Gurugram',
    state: 'Haryana',
    pincode: '122001',
    type: 'Home'
  },
  {
    id: 'addr_2',
    name: 'Arjun Sharma',
    mobile: '+91 98765 43210',
    addressLine: 'St Marys High School Road, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
    type: 'Work'
  }
];

export const initialCoupons: Coupon[] = [
  {
    code: 'CAKE10',
    discountPercent: 10,
    description: 'Get 10% discount on all raw materials!',
    minOrderValue: 200
  },
  {
    code: 'FREESHIP',
    discountPercent: 0, // Handled specifically for Free Shipping
    description: 'Free Shipping on orders above ₹499!',
    minOrderValue: 499
  }
];

export const initialNotifications: Notification[] = [
  {
    id: 'notif_1',
    title: 'Order Out for Delivery!',
    message: 'Your order #ORD-2024-7829 is on its way. ETA: 6:30 PM today.',
    time: '2 min ago',
    read: false,
    type: 'order'
  },
  {
    id: 'notif_2',
    title: 'Flat 20% OFF on Chocolates!',
    message: 'Use code CHOCO20 on your next purchase. Valid till midnight!',
    time: '1 hr ago',
    read: false,
    type: 'offer'
  },
  {
    id: 'notif_3',
    title: 'Order Confirmed',
    message: 'Your order #ORD-2024-7816 has been confirmed and is being processed.',
    time: '3 hrs ago',
    read: true,
    type: 'order'
  },
  {
    id: 'notif_4',
    title: 'New Products Added!',
    message: 'Blanched Almond Flour and 5 other products are now available on CakeHub.',
    time: '1 day ago',
    read: true,
    type: 'product'
  }
];

export const initialOrders: Order[] = [
  {
    id: 'ORD-2024-7829',
    userId: 'usr_arjun',
    addressId: 'addr_1',
    deliverySlot: 'Standard (Same Day)',
    items: [
      { id: 'item_1', productId: 'maida_1', quantity: 3, price: 185 },
      { id: 'item_2', productId: 'butter_1', quantity: 1, price: 275 },
      { id: 'item_3', productId: 'sugar_1', quantity: 1, price: 89 }
    ],
    totalAmount: 965,
    couponApplied: 'CAKE10',
    discountAmount: 110,
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    orderStatus: 'Out for Delivery',
    createdAt: '17 Dec 2024, 05:10 PM',
    timeline: [
      { status: 'Placed', time: '05:10 PM', completed: true },
      { status: 'Confirmed', time: '05:15 PM', completed: true },
      { status: 'Processing', time: '05:30 PM', completed: true },
      { status: 'Out for Delivery', time: '06:00 PM', completed: true },
      { status: 'Delivered', time: 'Pending', completed: false }
    ]
  },
  {
    id: 'ORD-2024-7816',
    userId: 'usr_arjun',
    addressId: 'addr_2',
    deliverySlot: 'Express (1-2 hrs)',
    items: [
      { id: 'item_4', productId: 'butter_1', quantity: 4, price: 275 },
      { id: 'item_5', productId: 'sugar_1', quantity: 2, price: 89 }
    ],
    totalAmount: 1240,
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    orderStatus: 'Processing',
    createdAt: '17 Dec 2024, 02:45 PM',
    timeline: [
      { status: 'Placed', time: '02:45 PM', completed: true },
      { status: 'Confirmed', time: '02:50 PM', completed: true },
      { status: 'Processing', time: '03:15 PM', completed: true },
      { status: 'Out for Delivery', time: 'Pending', completed: false },
      { status: 'Delivered', time: 'Pending', completed: false }
    ]
  },
  {
    id: 'ORD-2024-7804',
    userId: 'usr_arjun',
    addressId: 'addr_1',
    deliverySlot: 'Standard (Same Day)',
    items: [
      { id: 'item_6', productId: 'cocoa_1', quantity: 1, price: 380 }
    ],
    totalAmount: 380,
    paymentMethod: 'Card',
    paymentStatus: 'Paid',
    orderStatus: 'Delivered',
    createdAt: '17 Dec 2024, 11:20 AM',
    timeline: [
      { status: 'Placed', time: '11:20 AM', completed: true },
      { status: 'Confirmed', time: '11:25 AM', completed: true },
      { status: 'Processing', time: '11:45 AM', completed: true },
      { status: 'Out for Delivery', time: '12:15 PM', completed: true },
      { status: 'Delivered', time: '12:30 PM', completed: true }
    ]
  },
  {
    id: 'ORD-2024-7797',
    userId: 'usr_arjun',
    addressId: 'addr_1',
    deliverySlot: 'Next Morning',
    items: [
      { id: 'item_7', productId: 'butter_1', quantity: 2, price: 275 },
      { id: 'item_8', productId: 'sugar_1', quantity: 2, price: 89 }
    ],
    totalAmount: 725,
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    orderStatus: 'Confirmed',
    createdAt: '17 Dec 2024, 10:05 AM',
    timeline: [
      { status: 'Placed', time: '10:05 AM', completed: true },
      { status: 'Confirmed', time: '10:10 AM', completed: true },
      { status: 'Processing', time: 'Pending', completed: false },
      { status: 'Out for Delivery', time: 'Pending', completed: false },
      { status: 'Delivered', time: 'Pending', completed: false }
    ]
  }
];
