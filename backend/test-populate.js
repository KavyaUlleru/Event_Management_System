const mongoose = require('mongoose');
const path = require('path');
const User = require('./models/User');
const Venue = require('./models/Venue');
const Event = require('./models/Event');
const Registration = require('./models/Registration');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const testPopulate = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus-connect');
        
        console.log('Testing /events/my-registrations populate query...');
        const registrations = await Registration.find({})
            .populate({
                path: 'event',
                match: { expiresAt: { $gt: new Date() } },
                populate: {
                    path: 'venue organizer',
                    select: 'name location email'
                }
            })
            .sort({ registeredAt: -1 })
            .limit(1);

        console.log('Result populated successfully');
        process.exit(0);
    } catch (error) {
        console.error('Populate error:', error);
        process.exit(1);
    }
};

testPopulate();
