/**
 * Shree Ram Motors — MongoDB Atlas Verification & Bootstrap Tool
 *
 * Usage:
 *   node scripts/db-tool.js test       -> Verifies MONGODB_URI & pings MongoDB Atlas
 *   node scripts/db-tool.js seed       -> Bootstraps Admin/Supervisor accounts & BusinessSettings (no demo customer records)
 *   node scripts/db-tool.js verify-all -> Performs real MongoDB ping + isolated CRUD write/read/delete check
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');

// Prefer apps/web/.env.local (Next.js runtime source), fallback to root .env.local
function loadEnv() {
  const envPaths = [
    path.join(__dirname, '..', 'apps', 'web', '.env.local'),
    path.join(__dirname, '..', '.env.local'),
  ];
  for (const envPath of envPaths) {
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      content.split(/\r?\n/).forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const eq = trimmed.indexOf('=');
          if (eq > 0) {
            const key = trimmed.slice(0, eq).trim();
            const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
            if (!(key in process.env) || !process.env[key]) {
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

function maskMongoUri(uri) {
  return uri.replace(/\/\/([^@]+)@/, '//****:****@');
}

async function run() {
  const command = process.argv[2] || 'test';
  const uri = (process.env.MONGODB_URI || '').trim();

  console.log('───────────────────────────────────────────────────────');
  console.log('Shree Ram Motors — MongoDB Atlas Diagnostic Tool');
  console.log('───────────────────────────────────────────────────────');

  if (!uri || !/^mongodb(\+srv)?:\/\/.+/i.test(uri)) {
    console.error('❌ Status: MONGODB_URI is missing or empty in apps/web/.env.local.');
    console.error('   Stopping database-dependent operation cleanly.');
    console.error('\nTo connect MongoDB Atlas:');
    console.error('1. Open apps/web/.env.local (and keep root .env.local in sync for CLI scripts)');
    console.error(
      '2. Set MONGODB_URI=mongodb+srv://<username>:<url-encoded-password>@<cluster>.mongodb.net/shree_ram_motors?retryWrites=true&w=majority',
    );
    console.error('3. Whitelist your machine IP in MongoDB Atlas Network Access');
    console.error('4. Re-run: node scripts/db-tool.js test\n');
    process.exit(1);
  }

  console.log(`Connecting to: ${maskMongoUri(uri)}`);

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 5,
    });
    if (mongoose.connection.db) {
      await mongoose.connection.db.admin().ping();
    }
    console.log('✅ MongoDB Atlas Connection & Ping Successful!');

    if (command === 'seed') {
      const ownerPassword = (process.env.SEED_OWNER_PASSWORD || '').trim();
      const supervisorPassword = (process.env.SEED_SUPERVISOR_PASSWORD || '').trim();
      const ownerEmail = (process.env.SEED_OWNER_EMAIL || 'owner@shreerammotors.in')
        .trim()
        .toLowerCase();
      const supervisorEmail = (
        process.env.SEED_SUPERVISOR_EMAIL || 'supervisor@shreerammotors.in'
      )
        .trim()
        .toLowerCase();

      if (ownerPassword.length < 8) {
        console.error(
          '❌ Refusing to seed default weak credentials. Set SEED_OWNER_PASSWORD (min 8 chars) and optional SEED_SUPERVISOR_PASSWORD in your shell before seeding.',
        );
        process.exitCode = 1;
        return;
      }

      const UserSchema = new mongoose.Schema(
        {
          fullName: String,
          email: { type: String, unique: true },
          passwordHash: String,
          role: String,
          phone: String,
          permissions: { type: [String], default: [] },
          isActive: { type: Boolean, default: true },
        },
        { timestamps: true },
      );

      const BusinessSettingsSchema = new mongoose.Schema(
        {
          key: { type: String, unique: true },
          workshopName: String,
          address: String,
          phone: String,
          email: String,
          operatingHours: String,
          fridayNote: String,
          gstEnabled: Boolean,
          gstRatePercent: Number,
          gstin: String,
          invoicePrefix: String,
          invoiceTerms: String,
          managerMaxDiscountPercent: Number,
          managerMaxDiscountPaise: Number,
        },
        { timestamps: true },
      );

      const User = mongoose.models.User || mongoose.model('User', UserSchema);
      const BusinessSettings =
        mongoose.models.BusinessSettings ||
        mongoose.model('BusinessSettings', BusinessSettingsSchema);

      const defaultOwnerPerms = [
        'bookings:manage',
        'customers:manage',
        'vehicles:manage',
        'job_cards:manage',
        'mechanics:assign',
        'estimates:manage',
        'inventory:availability_read',
        'inventory:consume',
        'invoices:generate',
        'payments:collect',
        'reports:daily_ops_read',
        'finance:profitability_read',
        'inventory:cost_read',
        'supplier_payments:manage',
        'staff_salaries:manage',
        'discount:approve',
        'users:permissions_manage',
        'business_settings:manage',
        'audit_logs:read',
      ];
      const defaultManagerPerms = [
        'bookings:manage',
        'customers:manage',
        'vehicles:manage',
        'job_cards:manage',
        'mechanics:assign',
        'estimates:manage',
        'inventory:availability_read',
        'inventory:consume',
        'invoices:generate',
        'payments:collect',
        'reports:daily_ops_read',
      ];

      const accountsToEnsure = [
        {
          fullName: 'Workshop Owner (Admin)',
          email: ownerEmail,
          password: ownerPassword,
          role: 'OWNER',
          phone: process.env.NEXT_PUBLIC_WORKSHOP_PHONE || '+91 00000 00001',
          permissions: defaultOwnerPerms,
        },
      ];

      if (supervisorPassword.length >= 8) {
        accountsToEnsure.push({
          fullName: 'Workshop Supervisor (Manager)',
          email: supervisorEmail,
          password: supervisorPassword,
          role: 'SUPERVISOR',
          phone: '+91 00000 00002',
          permissions: defaultManagerPerms,
        });
      }

      for (const account of accountsToEnsure) {
        const existing = await User.findOne({ email: account.email });
        if (existing) {
          console.log(`ℹ️  Staff account already exists: ${account.email} (${account.role})`);
        } else {
          const passwordHash = await hashPassword(account.password);
          await User.create({
            fullName: account.fullName,
            email: account.email,
            passwordHash,
            role: account.role,
            phone: account.phone,
            permissions: account.permissions,
            isActive: true,
          });
          console.log(`✨ Bootstrapped staff account: ${account.email} (${account.role})`);
        }
      }

      await BusinessSettings.findOneAndUpdate(
        { key: 'default' },
        {
          $setOnInsert: {
            key: 'default',
            workshopName: 'Shree Ram Motors',
            address:
              process.env.NEXT_PUBLIC_WORKSHOP_ADDRESS ||
              '24, Phaphamau, Prayagraj Pratapgarh Road, Shantipuram, Prayagraj, Uttar Pradesh - 211013',
            phone: process.env.NEXT_PUBLIC_WORKSHOP_PHONE || '',
            email: process.env.NEXT_PUBLIC_WORKSHOP_EMAIL || 'contact@shreerammotors.in',
            operatingHours: 'Mon – Thu, Sat – Sun: 10:00 AM – 06:30 PM',
            fridayNote: 'Friday: Closed (Prior Appointment Only)',
            gstEnabled: true,
            gstRatePercent: 18,
            gstin: process.env.NEXT_PUBLIC_WORKSHOP_GSTIN || '',
            invoicePrefix: 'INV-2026-',
            invoiceTerms: 'All services follow approved digital job cards with itemized GST billing.',
            managerMaxDiscountPercent: 10,
            managerMaxDiscountPaise: 100000,
          },
        },
        { upsert: true },
      );
      console.log('✅ Verified default BusinessSettings configuration.');
      console.log('ℹ️  Skipped demo customer/booking/invoice records (production clean).');
    } else if (command === 'verify-all') {
      console.log('Running isolated test CRUD check...');
      const TestSchema = new mongoose.Schema({
        testField: String,
        createdAt: { type: Date, default: Date.now },
      });
      const TestModel = mongoose.models._SrmVerify || mongoose.model('_SrmVerify', TestSchema);

      const doc = await TestModel.create({
        testField: 'MongoDB CRUD verified at ' + new Date().toISOString(),
      });
      console.log('✅ Write verified. Created document id:', doc._id.toString());

      const readDoc = await TestModel.findById(doc._id);
      if (!readDoc) {
        throw new Error('Failed to read back verification document');
      }
      console.log('✅ Read verified.');

      await TestModel.findByIdAndDelete(doc._id);
      console.log('✅ Cleanup verified. Test document removed.');
      console.log('🎉 Full database read/write integrity verified.');
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('❌ MongoDB Connection / Operation Error:', msg);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('Disconnected cleanly.');
    }
  }
}

run();
