/**
 * Dummy Data for Development and Testing
 * Contains sample users, bookings, services, providers, and payments data
 * Always displayed alongside real API data
 */

export const dummyUsers = [
  {
    _id: "dummy-user-1",
    name: "John Doe",
    email: "john@example.com",
    phone: "9876543210",
    role: "user",
    isVerified: true,
    profileImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-user-2",
    name: "Jane Smith",
    email: "jane@example.com",
    phone: "9876543211",
    role: "user",
    isVerified: true,
    profileImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jane",
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-user-3",
    name: "Mike Johnson",
    email: "mike@example.com",
    phone: "9876543212",
    role: "user",
    isVerified: false,
    profileImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mike",
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-user-4",
    name: "Sarah Wilson",
    email: "sarah@example.com",
    phone: "9876543213",
    role: "user",
    isVerified: true,
    isBanned: false,
    profileImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const dummyProviders = [
  {
    _id: "dummy-provider-1",
    name: "Alex Home Services",
    email: "alex@homeservices.com",
    phone: "8765432109",
    role: "provider",
    isVerified: true,
    isKycVerified: true,
    isBanned: false,
    profileImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-provider-2",
    name: "Premium Cleaning Co",
    email: "info@premiumcleaning.com",
    phone: "8765432110",
    role: "provider",
    isVerified: true,
    isKycVerified: false,
    isBanned: false,
    profileImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Premium",
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-provider-3",
    name: "Tech Repair Masters",
    email: "contact@techrepair.com",
    phone: "8765432111",
    role: "provider",
    isVerified: true,
    isKycVerified: true,
    isBanned: false,
    profileImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=TechRepair",
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-provider-4",
    name: "Garden Experts Ltd",
    email: "gardeners@gardenexperts.com",
    phone: "8765432112",
    role: "provider",
    isVerified: false,
    isKycVerified: false,
    isBanned: true,
    profileImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Garden",
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const dummyServices = [
  {
    _id: "dummy-service-1",
    title: "Home Cleaning",
    description: "Professional home cleaning service with eco-friendly products",
    category: "Cleaning",
    price: 500,
    provider: "dummy-provider-1",
    isActive: true,
    createdAt: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-service-2",
    title: "Plumbing Repair",
    description: "24/7 emergency plumbing services",
    category: "Repair",
    price: 800,
    provider: "dummy-provider-2",
    isActive: true,
    createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-service-3",
    title: "Laptop Repair",
    description: "Laptop screen replacement and software troubleshooting",
    category: "Electronics",
    price: 1500,
    provider: "dummy-provider-3",
    isActive: true,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-service-4",
    title: "Garden Landscaping",
    description: "Complete garden design and landscaping services",
    category: "Gardening",
    price: 3000,
    provider: "dummy-provider-4",
    isActive: false,
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-service-5",
    title: "House Painting",
    description: "Interior and exterior house painting with premium paints",
    category: "Painting",
    price: 2000,
    provider: "dummy-provider-1",
    isActive: true,
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const dummyBookings = [
  {
    _id: "dummy-booking-1",
    user: {
      _id: "dummy-user-1",
      name: "John Doe",
      email: "john@example.com",
    },
    service: {
      _id: "dummy-service-1",
      title: "Home Cleaning",
      price: 500,
      provider: "dummy-provider-1",
    },
    bookingDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 500,
    status: "completed",
    notes: "Scheduled for weekly cleaning",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-booking-2",
    user: {
      _id: "dummy-user-2",
      name: "Jane Smith",
      email: "jane@example.com",
    },
    service: {
      _id: "dummy-service-3",
      title: "Laptop Repair",
      price: 1500,
      provider: "dummy-provider-3",
    },
    bookingDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 1500,
    status: "accepted",
    notes: "Screen replacement needed",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-booking-3",
    user: {
      _id: "dummy-user-3",
      name: "Mike Johnson",
      email: "mike@example.com",
    },
    service: {
      _id: "dummy-service-2",
      title: "Plumbing Repair",
      price: 800,
      provider: "dummy-provider-2",
    },
    bookingDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 800,
    status: "pending",
    notes: "Leaky tap in kitchen",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-booking-4",
    user: {
      _id: "dummy-user-4",
      name: "Sarah Wilson",
      email: "sarah@example.com",
    },
    service: {
      _id: "dummy-service-5",
      title: "House Painting",
      price: 2000,
      provider: "dummy-provider-1",
    },
    bookingDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 2000,
    status: "completed",
    notes: "Living room and hallway painted",
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-booking-5",
    user: {
      _id: "dummy-user-1",
      name: "John Doe",
      email: "john@example.com",
    },
    service: {
      _id: "dummy-service-2",
      title: "Plumbing Repair",
      price: 800,
      provider: "dummy-provider-2",
    },
    bookingDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 800,
    status: "cancelled",
    notes: "Cancelled due to scheduling conflict",
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const dummyPayments = [
  {
    _id: "dummy-payment-1",
    booking: "dummy-booking-1",
    amount: 500,
    method: "card",
    status: "paid",
    transactionId: "TXN-001-2024",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-payment-2",
    booking: "dummy-booking-2",
    amount: 1500,
    method: "card",
    status: "pending",
    transactionId: "TXN-002-2024",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-payment-3",
    booking: "dummy-booking-3",
    amount: 800,
    method: "upi",
    status: "failed",
    transactionId: "TXN-003-2024",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-payment-4",
    booking: "dummy-booking-4",
    amount: 2000,
    method: "netbanking",
    status: "paid",
    transactionId: "TXN-004-2024",
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "dummy-payment-5",
    booking: "dummy-booking-5",
    amount: 0,
    method: "cancelled",
    status: "refunded",
    transactionId: "TXN-005-2024",
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

/**
 * Helper functions to add dummy data to real data arrays
 */

export const mergeDummyUsers = (realUsers = []) => {
  return [...realUsers, ...dummyUsers];
};

export const mergeDummyProviders = (realProviders = []) => {
  return [...realProviders, ...dummyProviders];
};

export const mergeDummyServices = (realServices = []) => {
  return [...realServices, ...dummyServices];
};

export const mergeDummyBookings = (realBookings = []) => {
  return [...realBookings, ...dummyBookings];
};

export const mergeDummyPayments = (realPayments = []) => {
  return [...realPayments, ...dummyPayments];
};

/**
 * Filter dummy data by status or other criteria
 */

export const filterBookingsByStatus = (bookings, status) => {
  return bookings.filter((booking) => booking.status === status);
};

export const filterUsersByRole = (users, role) => {
  return users.filter((user) => user.role === role);
};

export const filterServicesByCategory = (services, category) => {
  return services.filter((service) => service.category === category);
};
