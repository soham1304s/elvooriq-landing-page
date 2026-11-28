const express = require('express');
const router = express.Router();
const featuredController = require('../controllers/featured.controller');
const authorize = require('../middlewares/rbac');

router.get('/video', featuredController.getFeaturedVideo);
router.get('/videos', featuredController.getFeaturedVideos);
router.post('/video', authorize(['ADMIN', 'EMPLOYEE']), featuredController.updateFeaturedVideo);
router.delete('/video', authorize(['ADMIN', 'EMPLOYEE']), featuredController.removeFeaturedVideo);
router.delete('/videos/:id', authorize(['ADMIN', 'EMPLOYEE']), featuredController.removeFeaturedVideoById);

module.exports = router;
