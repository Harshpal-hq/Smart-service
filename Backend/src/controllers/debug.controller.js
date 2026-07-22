const bcrypt = require('bcrypt');
const User = require('../models/user.model');
const Service = require('../models/service.model');
const Booking = require('../models/booking.model');
const Review = require('../models/review.model');

const DUMMY_PASSWORD = 'Password123!';

async function seedDummyData(req, res) {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ message: 'Debug seed is disabled in production' });
  }

  try {
    const hashedPassword = await bcrypt.hash(DUMMY_PASSWORD, 10);

    const [adminUser, providerUser, regularUser] = await Promise.all([
      User.findOneAndUpdate(
        { email: 'admin@smartservice.test' },
        {
          name: 'Admin User',
          email: 'admin@smartservice.test',
          password: hashedPassword,
          role: 'admin',
          isVerified: true,
          isKycVerified: true,
          address: { street: '1 Admin Way', city: 'City', state: 'State', pincode: '111111' }
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      ),
      User.findOneAndUpdate(
        { email: 'provider@smartservice.test' },
        {
          name: 'Demo Provider',
          email: 'provider@smartservice.test',
          password: hashedPassword,
          phone: '+911234567890',
          role: 'provider',
          isVerified: true,
          isKycVerified: false,
          kyc: {
            businessName: 'Smart Home Services',
            gstNumber: '27AAAPL1234C1Z2',
            panNumber: 'AAAPL1234C',
            documents: ['gst-certificate.pdf', 'pan-card.pdf'],
            status: 'pending',
            submittedAt: new Date()
          },
          address: { street: '42 Provider Lane', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' }
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      ),
      User.findOneAndUpdate(
        { email: 'user@smartservice.test' },
        {
          name: 'Demo User',
          email: 'user@smartservice.test',
          password: hashedPassword,
          role: 'user',
          isVerified: true,
          address: { street: '100 User Street', city: 'Delhi', state: 'Delhi', pincode: '110001' }
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      )
    ]);

    const servicesData = [
      {
        title: 'Home Appliance Repair',
        description: 'Fast and reliable home appliance repair for refrigerators, washing machines, and ovens.',
        category: 'Home Repair',
        price: 999,
        images: [
          'https://via.placeholder.com/600x400?text=Appliance+Repair+1',
          'https://via.placeholder.com/600x400?text=Appliance+Repair+2'
        ],
        rating: 4.8,
        totalReviews: 14,
        isActive: true
      },
      {
        title: 'AC Installation & Maintenance',
        description: 'Professional air conditioning installation, cleaning, and annual maintenance with warranty.',
        category: 'HVAC',
        price: 1499,
        images: [
          'https://via.placeholder.com/600x400?text=AC+Service+1',
          'https://via.placeholder.com/600x400?text=AC+Service+2'
        ],
        rating: 4.6,
        totalReviews: 28,
        isActive: true
      },
      {
        title: 'Electrical Troubleshooting',
        description: 'Expert electrician visits for fuse replacement, wiring checks, and power restoration.',
        category: 'Electrical',
        price: 799,
        images: [
          'https://via.placeholder.com/600x400?text=Electrical+Service+1',
          'https://via.placeholder.com/600x400?text=Electrical+Service+2'
        ],
        rating: 4.7,
        totalReviews: 21,
        isActive: true
      }
    ];

    const services = await Promise.all(
      servicesData.map((data) =>
        Service.findOneAndUpdate(
          { title: data.title, provider: providerUser._id },
          { ...data, provider: providerUser._id },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        )
      )
    );

    const bookingOne = await Booking.findOneAndUpdate(
      { user: regularUser._id, service: services[0]._id },
      {
        user: regularUser._id,
        service: services[0]._id,
        bookingDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        status: 'accepted',
        paymentStatus: 'paid',
        totalAmount: services[0].price,
        notes: 'Please arrive between 10am and 12pm.'
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const bookingTwo = await Booking.findOneAndUpdate(
      { user: regularUser._id, service: services[1]._id },
      {
        user: regularUser._id,
        service: services[1]._id,
        bookingDate: new Date(Date.now() + 48 * 60 * 60 * 1000),
        status: 'pending',
        paymentStatus: 'pending',
        totalAmount: services[1].price,
        notes: 'Need servicing after lunch hours.'
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const reviews = await Promise.all([
      Review.findOneAndUpdate(
        { user: regularUser._id, service: services[0]._id },
        {
          user: regularUser._id,
          service: services[0]._id,
          rating: 5,
          comment: 'Excellent service, fast response and professional repair.'
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      ),
      Review.findOneAndUpdate(
        { user: regularUser._id, service: services[2]._id },
        {
          user: regularUser._id,
          service: services[2]._id,
          rating: 4,
          comment: 'Great troubleshooting, fixed the wiring quickly.'
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      )
    ]);

    res.json({
      message: 'Dummy data seeded successfully',
      credentials: {
        admin: { email: adminUser.email, password: DUMMY_PASSWORD },
        provider: { email: providerUser.email, password: DUMMY_PASSWORD },
        user: { email: regularUser.email, password: DUMMY_PASSWORD }
      },
      adminUser,
      providerUser,
      regularUser,
      services,
      bookings: [bookingOne, bookingTwo],
      reviews
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to seed dummy data', error: error.message });
  }
}

module.exports = { seedDummyData };
