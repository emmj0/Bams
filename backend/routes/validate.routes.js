const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/validate.controller');

// Validate all chains: departments → classes → students
router.get('/', ctrl.validateAll);

module.exports = router;
