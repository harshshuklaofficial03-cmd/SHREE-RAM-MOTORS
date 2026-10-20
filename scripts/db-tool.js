/**
 * Shree Ram Motors — MongoDB Atlas Verification & Seed Tool
 * 
 * Usage:
 *   node scripts/db-tool.js test       -> Tests database connection
 *   node scripts/db-tool.js seed       -> Creates initial Owner & Supervisor users
 *   node scripts/db-tool.js verify-all -> Performs real insert & query test
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');

// Load environment from .env.local or apps/web/.env.local
function loadEnv() {
  const envPaths = [
    path.join(__dirname, '..', '.env.local'),
    path.join(__dirname, '..', 'apps', 'web', '.env.local'),
  ];
  for (const envPath of envPaths) {
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      content.split('\n').forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const eq = trimmed.indexOf('=');
          if (eq > 0) {
            const key = trimmed.slice(0, eq).trim();
            const val = trimmed.slice(eq + 1).trim();
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        }
      });
    }
  }
}

loadEnv();

function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

async function run() {
  const command = process.argv[2] || 'test';
  const uri = process.env.MONGODB_URI;

  console.log('───────────────────────────────────────────────────────');
  console.log('Shree Ram Motors — MongoDB Diagnostic & Seeding Tool');
  console.log('───────────────────────────────────────────────────────');

  if (!uri || !uri.trim()) {
    console.log('⚠️  Status: MONGODB_URI is currently empty in .env.local');
    console.log('   The application is running safely in Mock / Demo mode.');
    console.log('\nTo connect MongoDB Atlas:');
    console.log('1. Open .env.local');
    console.log('2. Set MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/shree_ram_motors');
    console.log('3. Run: node scripts/db-tool.js test\n');
    process.exit(0);
  }

  // Mask URI credentials when printing
  const maskedUri = uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');
  console.log(`Connecting to: ${maskedUri}`);

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 5,
    });
    console.log('✅ MongoDB Connection Successful! (State: Connected)');

    if (command === 'seed') {
      const UserSchema = new mongoose.Schema(
        {
          fullName: String,
          email: { type: String, unique: true },
          passwordHash: String,
          role: String,
          phone: String,
          isActive: { type: Boolean, default: true },
        },
        { timestamps: true }
      );

      const User = mongoose.models.User || mongoose.model('User', UserSchema);

      const defaultUsers = [
        {
          fullName: 'Workshop Owner (Admin)',
          email: 'owner@shreerammotors.in',
          password: 'Password@123',
          role: 'OWNER',
          phone: '+91 98765 43210',
        },
        {
          fullName: 'Floor Supervisor',
          email: 'supervisor@shreerammotors.in',
          password: 'Password@123',
          role: 'SUPERVISOR',
          phone: '+91 98765 43211',
        },
      ];

      for (const u of defaultUsers) {
        const existing = await User.findOne({ email: u.email });
        if (existing) {
          console.log(`ℹ️  User already exists: ${u.email} (${u.role})`);
        } else {
          const passwordHash = await hashPassword(u.password);
          await User.create({
            fullName: u.fullName,
            email: u.email,
            passwordHash,
            role: u.role,
            phone: u.phone,
          });
          console.log(`✨ Created user: ${u.email} (Password: ${u.password})`);
        }
      }
      console.log('🎉 Seeding completed successfully.');
    } else if (command === 'verify-all') {
      console.log('Running test CRUD operation...');
      const TestSchema = new mongoose.Schema({ testField: String, createdAt: { type: Date, default: Date.now } });
      const TestModel = mongoose.models._SrmVerify || mongoose.model('_SrmVerify', TestSchema);

      const doc = await TestModel.create({ testField: 'Connection verified at ' + new Date().toISOString() });
      console.log('✅ Write verified. Created document id:', doc._id.toString());

      const readDoc = await TestModel.findById(doc._id);
      console.log('✅ Read verified. Found:', readDoc.testField);

      await TestModel.findByIdAndDelete(doc._id);
      console.log('✅ Cleanup verified. Test document removed.');
      console.log('🎉 Full database read/write integrity verified.');
    }
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected cleanly.');
  }
}

run();
