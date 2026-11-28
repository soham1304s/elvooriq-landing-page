const express = require('express');
const router = express.Router();
const talentController = require('../controllers/talentController');
const authorize = require('../middlewares/rbac');
const { upload } = require('../config/cloudinary');

router.get('/', talentController.getTalent);
router.post('/', authorize(['ADMIN', 'EMPLOYEE']), upload.single('image'), talentController.addTalent);
router.delete('/:id', authorize(['ADMIN', 'EMPLOYEE']), talentController.deleteTalent);

module.exports = router;
