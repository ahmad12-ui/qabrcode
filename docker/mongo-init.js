// MongoDB initialization script
// Creates qabrcode database with proper user and indexes

db = db.getSiblingDB('qabrcode');

// Create application user
db.createUser({
  user: 'qabrcode_app',
  pwd: process.env.MONGO_APP_PASSWORD || 'app_secret',
  roles: [
    { role: 'readWrite', db: 'qabrcode' },
    { role: 'dbAdmin', db: 'qabrcode' },
  ],
});

// Create initial collections with validators
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'role'],
      properties: {
        email: { bsonType: 'string' },
        role: { enum: ['family', 'admin', 'visitor', 'superadmin'] },
      },
    },
  },
});

db.createCollection('graves');
db.createCollection('graveyards');
db.createCollection('duas');
db.createCollection('donations');
db.createCollection('qr_scans');
db.createCollection('time_capsules');
db.createCollection('blockchain_hashes');

print('✅ QabrCode database initialized successfully');
