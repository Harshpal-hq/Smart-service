const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

mongoose.connect(process.env.MONGO_URI)
.then(async () => {
    console.log("connected to db");
    
    // Auto-seed admin user if not exists
    try {
        const User = require('../models/user.model');
        
        // 1. Seed admin@smartservice.com
        const adminEmail1 = process.env.ADMIN_EMAIL || 'admin@smartservice.com';
        const adminPassword1 = process.env.ADMIN_PASSWORD || 'Admin@12345';
        const existingAdmin1 = await User.findOne({ email: adminEmail1 });
        if (!existingAdmin1) {
            const hashedPassword = await bcrypt.hash(adminPassword1, 10);
            await User.create({
                name: 'System Admin (COM)',
                email: adminEmail1,
                password: hashedPassword,
                role: 'admin',
                isVerified: true,
                isKycVerified: true,
                authMethod: 'password',
                address: { street: 'System Headquarters', city: 'Delhi', state: 'Delhi', pincode: '110001' }
            });
            console.log('✓ Seeding: admin@smartservice.com created.');
        }

        // 2. Seed admin@smartservice.test
        const adminEmail2 = 'admin@smartservice.test';
        const adminPassword2 = 'Password123!';
        const existingAdmin2 = await User.findOne({ email: adminEmail2 });
        if (!existingAdmin2) {
            const hashedPassword = await bcrypt.hash(adminPassword2, 10);
            await User.create({
                name: 'System Admin (TEST)',
                email: adminEmail2,
                password: hashedPassword,
                role: 'admin',
                isVerified: true,
                isKycVerified: true,
                authMethod: 'password',
                address: { street: 'System Headquarters', city: 'Delhi', state: 'Delhi', pincode: '110001' }
            });
            console.log('✓ Seeding: admin@smartservice.test created.');
        }
        
        console.log('✓ Seeding: Admin user checks complete.');
    } catch (err) {
        console.error('Error seeding admin user:', err);
    }
})
.catch((err) => {
    console.log("error connecting to db", err)
});

module.exports = mongoose;