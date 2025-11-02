require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = process.argv[2];
    if (!email) {
      console.log('Usage: node scripts/make-admin.js you@example.com');
      process.exit(1);
    }
    await User.updateOne({ email }, { $addToSet: { roles: 'Admin' } });
    console.log(`Done. ${email} now has Admin role.`);
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
})();
