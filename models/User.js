const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  emailEncrypted: { type: String },
  bioEncrypted: { type: String },
  bio: { type: String },

  email:    { type: String, required: true, unique: true },
  name:     { type: String },
  passwordHash: { type: String },    
  provider: { type: String, default: 'local' },
  googleId: { type: String },
  roles:    { type: [String], default: ['User'] }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
