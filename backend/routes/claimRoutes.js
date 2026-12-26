const express = require('express');
const verifyToken = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');
const {
  getClaimableItems,
  getMyClaims,
  createClaim,
  getClaimsForReporter,
  resolveReporterClaim
} = require('../controllers/claimController');

const router = express.Router();
router.use(verifyToken);
router.get('/claimable', getClaimableItems);
router.get('/my', getMyClaims);
router.get('/reporter/pending', getClaimsForReporter);
router.put('/reporter/:claimId', resolveReporterClaim);
router.post('/:foundItemId', upload.single('evidenceImage'), createClaim);

module.exports = router;
