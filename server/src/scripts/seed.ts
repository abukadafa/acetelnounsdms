import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.model';
import AcademicEvent from '../models/AcademicEvent.model';
import Course from '../models/Course.model';

dotenv.config();

const adminUser = {
    name: 'Admin User',
    username: 'admin',
    email: 'admin@acetel.edu',
    password: 'adminpassword123',
    role: 'admin',
    programmes: ['MSc Management Information System'],
    status: 'enrolled',
};

const facilitators = [
    {
        name: 'Dr. John Smith',
        username: 'jsmith',
        email: 'jsmith@acetel.edu',
        password: 'facilitatorpass123',
        role: 'facilitator',
        programmes: ['MSc Artificial Intelligence', 'PhD Artificial Intelligence'],
        status: 'enrolled',
    },
    {
        name: 'Dr. Jane Doe',
        username: 'jdoe',
        email: 'jdoe@acetel.edu',
        password: 'facilitatorpass123',
        role: 'facilitator',
        programmes: ['MSc Cybersecurity', 'PhD Cybersecurity'],
        status: 'enrolled',
    },
    {
        name: 'Prof. Mike Ross',
        username: 'mross',
        email: 'mross@acetel.edu',
        password: 'facilitatorpass123',
        role: 'facilitator',
        programmes: ['MSc Management Information System', 'PhD Management Information System'],
        status: 'enrolled',
    },
];

const shortCourseList = [
    { title: 'Intro to AI Systems', duration: '4 Weeks', studentsCount: 15, status: 'Active' },
    { title: 'Network Security Essentials', duration: '6 Weeks', studentsCount: 20, status: 'Active' },
    { title: 'Data Governance for Managers', duration: '5 Weeks', studentsCount: 12, status: 'Active' },
];

const academicEvents = [
    { name: 'AI ethics Symposium', type: 'Conference', date: new Date('2026-05-15'), location: 'Main Hall', description: 'Exploring the ethical implications of AI.' },
    { name: 'Cyber Warfare Workshop', type: 'Workshop', date: new Date('2026-06-20'), location: 'Cyber Lab', description: 'Hands-on training on cyber defense.' },
    { name: 'MIS Innovation Summit', type: 'Conference', date: new Date('2026-07-10'), location: 'Webinar', description: 'Future trends in Information Systems.' },
];

const seedDatabase = async () => {
    if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PROD_SEED !== 'true') {
        console.error('❌ CRITICAL: Seeding is disabled in production.');
        process.exit(1);
    }

    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/acetel_sdms';
        await mongoose.connect(mongoURI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data (Users, Events, Courses)
        await User.deleteMany({});
        await AcademicEvent.deleteMany({});
        await Course.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Insert admin and facilitators
        await User.insertMany(facilitators);
        await new User(adminUser).save();
        await AcademicEvent.insertMany(academicEvents);
        
        // Seed courses
        const firstFacilitator = await User.findOne({ role: 'facilitator' });
        if (firstFacilitator) {
            const coursesToSeed = shortCourseList.map(c => ({
                code: c.title.split(' ').map(w => w[0]).join('').toUpperCase() + '101',
                name: c.title,
                department: 'ACETEL',
                facilitator: firstFacilitator._id
            }));
            await Course.insertMany(coursesToSeed);
        }

        console.log('✅ Seeded ACETEL SDMS data successfully');
        await mongoose.connection.close();
        console.log('✅ Database connection closed');
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
