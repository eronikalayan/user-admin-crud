// Mongoose model for users.
// Replaced by the PostgreSQL users table (database/schema.sql) in TODO #21–#30; delete afterwards.

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, unique: true },
    role: { type: String, enum: ['Member', 'Admin'], default: 'Member' },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true },
);

// Send `id` instead of `_id` and hide `__v`, matching what the frontend expects.
userSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('User', userSchema);
