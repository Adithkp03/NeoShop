const mongoose = require('mongoose');
const dotenv = require('dotenv');
// const colors = require('colors'); 
const users = require('./data/users.js');
const products = require('./data/products.js');
const User = require('./models/User.js');
const Product = require('./models/Product.js');
const connectDB = require('./config/db.js');
const bcrypt = require('bcryptjs');

dotenv.config({ path: '../.env' });

console.log('Seeder started...');

const importData = async () => {
    try {
        console.log('Step 1: Clearing DB (Dropping Collections)...');
        // Handle cases where collections might not exist yet
        try { await Product.collection.drop(); } catch (e) { console.log('Product collection not found, skipping drop.'); }
        try { await User.collection.drop(); } catch (e) { console.log('User collection not found, skipping drop.'); }

        console.log('DB Cleared.');

        console.log('Step 2: Hashing passwords...');
        const usersWithHashedPasswords = users.map(user => {
            const salt = bcrypt.genSaltSync(10);
            return { ...user, password: bcrypt.hashSync(user.password, salt) };
        });

        console.log('Step 3: Inserting Users...');
        const createdUsers = await User.insertMany(usersWithHashedPasswords);
        console.log('Users Inserted.');

        const adminUser = createdUsers[0]._id;

        console.log('Step 4: Preparing Products...');
        const sampleProducts = products.map((product) => {
            return { ...product, user: adminUser };
        });

        console.log('Step 5: Inserting Products...');
        await Product.insertMany(sampleProducts);
        console.log('Products Inserted.');

        console.log('Data Imported Successfully!');
        process.exit();
    } catch (error) {
        console.error('Seeder Error:', error);
        process.exit(1);
    }
};

const destroyData = async () => {
    try {
        await Product.deleteMany();
        await User.deleteMany();

        console.log('Data Destroyed!');
        process.exit();
    } catch (error) {
        console.error('Destroy Error:', error);
        process.exit(1);
    }
};

const run = async () => {
    try {
        await connectDB();

        // Skip Order model for now

        if (process.argv[2] === '-d') {
            await destroyData();
        } else {
            await importData();
        }
    } catch (err) {
        console.error('Run Error:', err);
        process.exit(1);
    }
};

run();
