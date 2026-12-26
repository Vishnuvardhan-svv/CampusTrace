const Claim = require('../models/Claim');
const FoundItem = require('../models/FoundItem');
const LostItem = require('../models/LostItem');

exports.getClaimableItems = async (req, res) => {
  try {
    const items = await FoundItem.find({ user: { $ne: req.user.id }, status: { $in: ['open', null] }, contactPhone: { $exists: true, $nin: [null, ''] } })
      .populate('user', 'name').sort({ createdAt: -1 }).lean();
    const claims = await Claim.aggregate([
      { $match: { foundItem: { $in: items.map(i => i._id) }, status: 'pending' } },
      { $group: { _id: '$foundItem', count: { $sum: 1 } } }
    ]);
    const counts = new Map(claims.map(c => [String(c._id), c.count]));
    const mine = new Set((await Claim.find({ claimant: req.user.id }).distinct('foundItem')).map(String));
    res.json(items.filter(i => !mine.has(String(i._id))).map(i => ({ ...i, pendingClaimCount: counts.get(String(i._id)) || 0 })));
  } catch (error) { res.status(500).json({ message: 'Unable to load claimable items' }); }
};

exports.getMyClaims = async (req, res) => {
  try {
    const claims = await Claim.find({ claimant: req.user.id })
      .populate({ path: 'foundItem', populate: { path: 'user', select: 'name email' } })
      .sort({ createdAt: -1 }).lean();
    const counts = await Claim.aggregate([{ $match: { status: 'pending' } }, { $group: { _id: '$foundItem', count: { $sum: 1 } } }]);
    const byItem = new Map(counts.map(c => [String(c._id), c.count]));
    res.json(claims.map(c => {
      const result = { ...c, pendingClaimCount: byItem.get(String(c.foundItem?._id)) || 0 };
      if (result.status !== 'approved' && result.foundItem) {
        delete result.foundItem.contactPhone;
        if (result.foundItem.user) delete result.foundItem.user.email;
      }
      return result;
    }));
  } catch (error) { res.status(500).json({ message: 'Unable to load your claims' }); }
};

exports.createClaim = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Upload a photo of the item you lost to support your claim' });
    const message = String(req.body.message || '').trim();
    if (!message || message.length > 1000) return res.status(400).json({ message: 'Explain why this item belongs to you (up to 1000 characters)' });
    const item = await FoundItem.findById(req.params.foundItemId);
    if (!item || (item.status && item.status !== 'open')) return res.status(404).json({ message: 'This item is no longer available to claim' });
    if (String(item.user) === req.user.id) return res.status(403).json({ message: 'You cannot claim an item you reported' });
    const claim = await Claim.create({ claimant: req.user.id, foundItem: item._id, message, evidenceImage: `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}` });
    res.status(201).json({ message: 'Ownership claim submitted for review', data: claim });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'You have already claimed this item' });
    res.status(500).json({ message: 'Unable to submit claim' });
  }
};

exports.getClaimsForReporter = async (req, res) => {
  try {
    const foundIds = await FoundItem.find({ user: req.user.id }).distinct('_id');
    const claims = await Claim.find({ foundItem: { $in: foundIds }, status: 'pending' })
      .populate('claimant', 'name email prn')
      .populate('foundItem', 'itemName category description location image status user')
      .sort({ createdAt: 1 });
    res.json(claims);
  } catch (error) { res.status(500).json({ message: 'Unable to load claims on your found reports' }); }
};

exports.resolveReporterClaim = async (req, res) => {
  try {
    const decision = String(req.body.decision || '').toLowerCase();
    if (!['approved', 'rejected'].includes(decision)) return res.status(400).json({ message: 'Decision must be approved or rejected' });
    const claim = await Claim.findById(req.params.claimId).populate('foundItem');
    if (!claim || claim.status !== 'pending') return res.status(409).json({ message: 'Claim is missing or has already been reviewed' });
    const item = claim.foundItem;
    if (!item || String(item.user) !== req.user.id) return res.status(403).json({ message: 'Only the person who reported this found item can review its claims' });
    if (item.status && item.status !== 'open') return res.status(409).json({ message: 'Item is no longer open' });
    if (decision === 'approved') {
      const itemUpdate = await FoundItem.updateOne(
        { _id: item._id, user: req.user.id, status: { $in: ['open', null] } },
        { $set: { status: 'returned', claimedBy: claim.claimant } }
      );
      if (itemUpdate.modifiedCount !== 1) return res.status(409).json({ message: 'Another claim has already been approved for this item' });
    }
    claim.status = decision; claim.reviewedBy = req.user.id; claim.reviewedAt = new Date(); await claim.save();
    if (decision === 'approved') {
      await Claim.updateMany({ foundItem: item._id, _id: { $ne: claim._id }, status: 'pending' }, { $set: { status: 'rejected', reviewedBy: req.user.id, reviewedAt: new Date() } });
      if (item.matchedWith) await LostItem.findByIdAndUpdate(item.matchedWith, { status: 'returned' });
    }
    res.json({ message: `Claim ${decision}`, data: claim });
  } catch (error) { res.status(500).json({ message: 'Unable to resolve claim' }); }
};
