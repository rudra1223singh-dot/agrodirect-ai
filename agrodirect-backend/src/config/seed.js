/**
 * Database Seed Script
 * Pre-populates the database with the products and farmers from the frontend data.ts.
 * Run: npm run seed
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { config, validateEnv } = require('./env');

// Validate env
validateEnv();

// Import models
const User = require('../models/User');
const Farmer = require('../models/Farmer');
const Product = require('../models/Product');

// ── Seed Data (from frontend src/data.ts) ──

const users = [
  {
    name: 'Marvin McKinney',
    email: 'marvin@agrodirect.ai',
    password: 'farmer123456',
    role: 'farmer',
    phone: '9876543210',
  },
  {
    name: 'Savannah Nguyen',
    email: 'savannah@agrodirect.ai',
    password: 'farmer123456',
    role: 'farmer',
    phone: '9876543211',
  },
  {
    name: 'Admin User',
    email: 'admin@agrodirect.ai',
    password: 'admin1234567',
    role: 'admin',
  },
  {
    name: 'Test Consumer',
    email: 'consumer@agrodirect.ai',
    password: 'consumer12345',
    role: 'consumer',
  },
];

const farmersData = [
  {
    farmName: 'McKinney Green Farms',
    location: 'Nashik, Maharashtra',
    story: 'Traditional farming family using modern AI-driven sustainable methods for the last 3 years.',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?q=80&w=400&auto=format&fit=crop',
    isVerified: true,
    specialties: ['Fruits', 'Green Leafy Vegetables'],
    farmType: 'organic',
  },
  {
    farmName: "Nature's Bounty",
    location: 'Anantapur, AP',
    story: 'Organic pioneer focusing on regenerative agriculture and heirloom varieties.',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?q=80&w=400&auto=format&fit=crop',
    isVerified: true,
    specialties: ['Exotic Vegetables', 'Organic Honey'],
    farmType: 'organic',
  },
];

const productsData = [
  {
    name: 'Organic Hass Avocados',
    price: 4.50,
    unit: 'pc',
    category: 'Fruits',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?q=80&w=800&auto=format&fit=crop',
    isOrganic: true,
    stock: 200,
    description: 'Premium organic Hass avocados, hand-picked at peak ripeness.',
    farmerIndex: 0,
  },
  {
    name: 'Fresh Heirloom Tomatoes',
    price: 3.20,
    unit: 'kg',
    category: 'Vegetables',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1592841608418-3871c9df01e6?q=80&w=800&auto=format&fit=crop',
    isOrganic: true,
    stock: 300,
    description: 'Heirloom tomatoes grown with regenerative farming practices.',
    farmerIndex: 1,
  },
  {
    name: 'Farm Fresh A2 Milk',
    price: 2.80,
    unit: 'L',
    category: 'Dairy',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1563636619-e910bd493996?q=80&w=800&auto=format&fit=crop',
    isOrganic: false,
    stock: 500,
    description: 'Pure A2 milk from grass-fed indigenous cows.',
    farmerIndex: 0,
  },
  {
    name: 'Wild Forest Honey',
    price: 12.50,
    unit: '500g',
    category: 'Organic',
    rating: 5.0,
    image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?q=80&w=800&auto=format&fit=crop',
    isOrganic: true,
    stock: 100,
    description: 'Raw, unprocessed wild forest honey collected by tribal communities.',
    farmerIndex: 1,
  },
  {
    name: 'Basmati Long Grain Rice',
    price: 8.90,
    unit: 'kg',
    category: 'Grains',
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=800&auto=format&fit=crop',
    isOrganic: false,
    stock: 1000,
    description: 'Premium aged Basmati rice with natural aroma.',
    farmerIndex: 0,
  },
  {
    name: 'Crimson Seedless Grapes',
    price: 5.40,
    unit: 'kg',
    category: 'Fruits',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1537084642907-629340c7e59c?q=80&w=800&auto=format&fit=crop',
    isOrganic: false,
    stock: 250,
    description: 'Sweet, seedless crimson grapes from Nashik vineyards.',
    farmerIndex: 0,
  },
];

// ── Seed Function ──

const seedDatabase = async () => {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Farmer.deleteMany({});
    await Product.deleteMany({});

    // Create users
    console.log('👤 Creating users...');
    const createdUsers = [];
    for (const userData of users) {
      const user = await User.create(userData);
      createdUsers.push(user);
    }

    // Create farmer profiles (first 2 users are farmers)
    console.log('🧑‍🌾 Creating farmer profiles...');
    const createdFarmers = [];
    for (let i = 0; i < farmersData.length; i++) {
      const farmer = await Farmer.create({
        ...farmersData[i],
        userId: createdUsers[i]._id,
      });
      createdFarmers.push(farmer);
    }

    // Create products
    console.log('🥬 Creating products...');
    for (const productData of productsData) {
      const { farmerIndex, ...productFields } = productData;

      await Product.create({
        ...productFields,
        farmerId: createdFarmers[farmerIndex]._id,
        farmerName: createdUsers[farmerIndex].name,
      });
    }

    console.log('\n✅ Database seeded successfully!');
    console.log('─────────────────────────────────');
    console.log(`   Users:    ${createdUsers.length}`);
    console.log(`   Farmers:  ${createdFarmers.length}`);
    console.log(`   Products: ${productsData.length}`);
    console.log('─────────────────────────────────');
    console.log('\n📧 Test Accounts:');
    console.log('   Farmer:   marvin@agrodirect.ai / farmer123456');
    console.log('   Farmer:   savannah@agrodirect.ai / farmer123456');
    console.log('   Admin:    admin@agrodirect.ai / admin1234567');
    console.log('   Consumer: consumer@agrodirect.ai / consumer12345');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
