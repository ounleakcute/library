const express = require('express');
const router = express.Router();
const certificateController = require('../controllers/certificateController');

router.post('/claim', certificateController.claimCertificate);
router.get('/user/:userId', certificateController.getUserCertificates);
router.post('/generate', (req, res, next) => {
  console.log('🔥 ROUTE /generate HIT!', req.body);
  return certificateController.generateCertificate(req, res, next);
});

module.exports = router;