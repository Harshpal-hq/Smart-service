/**
 * Dynamic Data Generator for Analytics and Charts
 * Generates realistic data for admin dashboard analytics
 */

/**
 * Generate booking statistics for chart display
 * @returns {Object} Contains completed, pending, accepted, cancelled booking counts
 */
export const generateBookingStats = () => {
  return {
    completed: 45,
    pending: 12,
    accepted: 8,
    cancelled: 5,
    total: 70,
  };
};

/**
 * Generate user registration trend data (last 7 days)
 * @returns {Array} Array of daily registration counts
 */
export const generateUserRegistrationTrend = () => {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return days.map((day, index) => ({
    day,
    users: Math.floor(Math.random() * 50) + 10,
    providers: Math.floor(Math.random() * 20) + 5,
  }));
};

/**
 * Generate revenue data (last 30 days)
 * @returns {Array} Array of daily revenue data
 */
export const generateRevenueData = () => {
  const data = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toISOString().split("T")[0],
      revenue: Math.floor(Math.random() * 50000) + 5000,
    });
  }
  return data;
};

/**
 * Generate service popularity data
 * @returns {Array} Array of services with booking counts
 */
export const generateServicePopularity = () => {
  return [
    { name: "Home Cleaning", bookings: 45, revenue: 22500 },
    { name: "Plumbing Repair", bookings: 32, revenue: 25600 },
    { name: "Laptop Repair", bookings: 28, revenue: 42000 },
    { name: "House Painting", bookings: 18, revenue: 36000 },
    { name: "Electrical Work", bookings: 15, revenue: 30000 },
    { name: "Garden Services", bookings: 12, revenue: 36000 },
  ];
};

/**
 * Generate provider performance metrics
 * @returns {Array} Array of top performing providers
 */
export const generateProviderPerformance = () => {
  return [
    {
      _id: "dummy-provider-1",
      name: "Alex Home Services",
      servicesCount: 5,
      bookingsCount: 45,
      completionRate: 95,
      averageRating: 4.8,
      earnings: 22500,
    },
    {
      _id: "dummy-provider-2",
      name: "Premium Cleaning Co",
      servicesCount: 3,
      bookingsCount: 32,
      completionRate: 88,
      averageRating: 4.5,
      earnings: 12800,
    },
    {
      _id: "dummy-provider-3",
      name: "Tech Repair Masters",
      servicesCount: 4,
      bookingsCount: 28,
      completionRate: 92,
      averageRating: 4.7,
      earnings: 21000,
    },
  ];
};

/**
 * Generate category distribution data (pie chart)
 * @returns {Array} Array of categories with booking counts
 */
export const generateCategoryDistribution = () => {
  return [
    { name: "Cleaning", value: 45, color: "#3b82f6" },
    { name: "Repair", value: 35, color: "#8b5cf6" },
    { name: "Installation", value: 25, color: "#ec4899" },
    { name: "Gardening", value: 15, color: "#10b981" },
    { name: "Other", value: 10, color: "#f59e0b" },
  ];
};

/**
 * Generate payment method distribution
 * @returns {Array} Array of payment methods with counts
 */
export const generatePaymentMethodDistribution = () => {
  return [
    { method: "Card", count: 45, percentage: 45 },
    { method: "UPI", count: 35, percentage: 35 },
    { method: "Net Banking", count: 15, percentage: 15 },
    { method: "Wallet", count: 5, percentage: 5 },
  ];
};

/**
 * Generate monthly revenue trend
 * @returns {Array} Array of monthly data
 */
export const generateMonthlyRevenueTrend = () => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  return months.map((month, index) => ({
    month,
    revenue: Math.floor(Math.random() * 500000) + 100000,
    bookings: Math.floor(Math.random() * 100) + 20,
  }));
};

/**
 * Generate KYC verification status distribution
 * @returns {Object} Counts of verified and unverified providers
 */
export const generateKycStatus = () => {
  return {
    verified: 25,
    pending: 8,
    rejected: 2,
    total: 35,
  };
};

/**
 * Generate user activity data (heatmap style)
 * @returns {Object} Contains hourly and daily activity patterns
 */
export const generateUserActivity = () => {
  const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);
  const activity = hours.map((hour) => ({
    hour,
    users: Math.floor(Math.random() * 100) + 10,
  }));
  return activity;
};

/**
 * Generate top rated services
 * @returns {Array} Array of highest rated services
 */
export const generateTopRatedServices = () => {
  return [
    {
      _id: "dummy-service-1",
      title: "Home Cleaning",
      rating: 4.9,
      reviews: 156,
      category: "Cleaning",
    },
    {
      _id: "dummy-service-3",
      title: "Laptop Repair",
      rating: 4.8,
      reviews: 89,
      category: "Electronics",
    },
    {
      _id: "dummy-service-5",
      title: "House Painting",
      rating: 4.7,
      reviews: 64,
      category: "Painting",
    },
    {
      _id: "dummy-service-2",
      title: "Plumbing Repair",
      rating: 4.6,
      reviews: 120,
      category: "Repair",
    },
  ];
};

/**
 * Generate complete admin dashboard analytics
 * @returns {Object} All analytics data for dashboard
 */
export const generateCompleteAnalytics = () => {
  return {
    bookingStats: generateBookingStats(),
    userRegistrationTrend: generateUserRegistrationTrend(),
    revenueData: generateRevenueData(),
    servicePopularity: generateServicePopularity(),
    providerPerformance: generateProviderPerformance(),
    categoryDistribution: generateCategoryDistribution(),
    paymentMethodDistribution: generatePaymentMethodDistribution(),
    monthlyRevenueTrend: generateMonthlyRevenueTrend(),
    kycStatus: generateKycStatus(),
    userActivity: generateUserActivity(),
    topRatedServices: generateTopRatedServices(),
  };
};

/**
 * Generate dashboard summary cards data
 * @returns {Object} Summary statistics for overview cards
 */
export const generateDashboardSummary = () => {
  return {
    totalRevenue: 580000,
    totalBookings: 130,
    totalUsers: 245,
    totalProviders: 35,
    completionRate: 91.5,
    averageRating: 4.7,
    activeServices: 58,
    thisMonthRevenue: 125000,
    thisMonthBookings: 32,
    thisMonthNewUsers: 18,
  };
};
