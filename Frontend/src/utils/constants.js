export const ROLES = {
  USER: 'user',
  PROVIDER: 'provider',
  ADMIN: 'admin',
};

export const BOOKING_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
};

export const KYC_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
};

export const SERVICE_CATEGORIES = [
  'Plumbing',
  'Electrical',
  'Cleaning',
  'Carpentry',
  'Painting',
  'AC Repair',
  'Appliance Repair',
  'Home Maintenance',
  'Beauty & Wellness',
  'Other',
];

export const BOOKING_STATUS_COLORS = {
  pending: 'bg-yellow-900 text-yellow-200',
  accepted: 'bg-blue-900 text-blue-200',
  'in-progress': 'bg-purple-900 text-purple-200',
  completed: 'bg-green-900 text-green-200',
  cancelled: 'bg-red-900 text-red-200',
};

export const PAYMENT_STATUS_COLORS = {
  pending: 'bg-yellow-900 text-yellow-200',
  paid: 'bg-green-900 text-green-200',
  failed: 'bg-red-900 text-red-200',
};
