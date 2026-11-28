const express = require('express');
const router = express.Router();
const creatorController = require('../controllers/creatorController');
const authorize = require('../middlewares/rbac');
const { upload } = require('../config/cloudinary');

router.get('/', creatorController.getCreators);
router.post('/', authorize(['ADMIN', 'EMPLOYEE']), upload.single('image'), creatorController.addCreator);
router.delete('/:id', authorize(['ADMIN', 'EMPLOYEE']), creatorController.deleteCreator);

module.exports = router;
