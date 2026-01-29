const mongoose = require('mongoose');
const dotenv = require('dotenv');
const users = require('./data/users.js');
const products = require('./data/products.js');
const User = require('./models/User.js');
const Product = require('./models/Product.js');
const connectDB = require('./config/db.js');
const bcrypt = require('bcryptjs');

dotenv.config({ path: '../.env' });

console.log('Seeder FIX started...');

const run = async () => {
    try {
        await connectDB();
        console.log('DB Connected.');

        // Access native DB connection
        const db = mongoose.connection.db;

        // List collections
        const collections = await db.listCollections().toArray();
        const collectionNames = collections.map(c => c.name);
        console.log('Existing collections:', collectionNames);

        // Drop Users if exists
        if (collectionNames.includes('users')) {
            console.log('Dropping users collection...');
            await db.dropCollection('users');
            console.log('Users collection dropped.');
        }

        // Drop Products if exists
        if (collectionNames.includes('products')) {
            console.log('Dropping products collection...');
            await db.dropCollection('products');
            console.log('Products collection dropped.');
        }

        console.log('Seeding Data...');

        // Hash passwords
        const usersWithHashedPasswords = users.map(user => {
            const salt = bcrypt.genSaltSync(10);
            return { ...user, password: bcrypt.hashSync(user.password, salt) };
        });

        const createdUsers = await User.insertMany(usersWithHashedPasswords);
        const adminUser = createdUsers[0]._id;

        const sampleProducts = products.map((product) => {
            return { ...product, user: adminUser };
        });

        await Product.insertMany(sampleProducts);

        console.log('Data Imported Successfully!');
        process.exit();

    } catch (err) {
        console.error('Fatal Error:', err);
        process.exit(1);
    }
};

run();
