const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  foundItem: { type: mongoose.Schema.Types.ObjectId, ref: 'FoundItem', required: true },
  relatedLostItem: { type: mongoose.Schema.Types.ObjectId, ref: 'LostItem', default: null },
  message: { type: String, required: true, trim: true, maxlength: 1000 },
  evidenceImage: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reviewedAt: { type: Date, default: null }
}, { timestamps: true });

claimSchema.index({ claimant: 1, foundItem: 1 }, { unique: true });
claimSchema.index({ status: 1, createdAt: 1 });
module.exports = mongoose.model('Claim', claimSchema);
