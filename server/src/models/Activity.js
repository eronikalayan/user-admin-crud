// Mongoose model for one activity log entry: who did what to which user, and when.
// Used by: services/activityService.js (writes), controllers/activityController.js (reads)

import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    action: { type: String, required: true, enum: ['user.created', 'user.updated', 'user.deleted'] },
    userId: { type: String, required: true }, // PostgreSQL UUID
    userName: { type: String, required: true }, // copied, so the entry still reads well after a delete
    changes: { type: mongoose.Schema.Types.Mixed }, // any shape, e.g. { role: { from, to } }
  },
  { timestamps: { createdAt: true, updatedAt: false } }, // entries are never edited
);

activitySchema.index({ userId: 1, createdAt: -1 });

activitySchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('Activity', activitySchema);
