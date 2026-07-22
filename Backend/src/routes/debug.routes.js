const express = require('express');
const router = express.Router();
const { seedDummyData } = require('../controllers/debug.controller');

router.post('/seed', seedDummyData);

module.exports = router;
