const mongoose = require('mongoose');

const foundItemSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  itemName: { type: String, trim: true, maxlength: 120 },
  category: {
    type: String,
    required: true
  },
  description: String,
  keywords: [String],
  dateFound: Date,
  location: String,
  contactPhone: { type: String, required: true, trim: true },
  image: String,              // uploaded file name
  status: { type: String, enum: ['open', 'returned'], default: 'open' },
  claimedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  matchedWith: {              // reference to LostItem if matched
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LostItem',
    default: null
  },
  matchScore: Number,         // how well it matches
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('FoundItem', foundItemSchema);
