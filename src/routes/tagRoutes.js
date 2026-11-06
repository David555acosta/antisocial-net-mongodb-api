const { Router } = require('express');
const router = Router();
const { Tag } = require('../db/models');
const tagController = require('../controllers/tagController');
const { validadorId, validatorExist, validatorSchema } = require('../middlewares/generalValidators/validators');
const { validatorTagNameUnique } = require('../middlewares/tagValidator');
const { schemaTag } = require('../schemas/tag.schema');

router.get('/', tagController.getTags);
router.post('/', validatorSchema(schemaTag), validatorTagNameUnique, tagController.addTag);
router.get('/:id', validadorId, validatorExist(Tag), tagController.getTagById);
router.put('/:id', validadorId, validatorExist(Tag), validatorSchema(schemaTag), validatorTagNameUnique, tagController.updateTag);
router.delete('/:id', validadorId, validatorExist(Tag), tagController.deleteTag);

module.exports = router;
