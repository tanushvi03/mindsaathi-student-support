const express = require('express')
const router = express.Router()
const { crisisCheck } = require('../controllers/crisisController')

router.post('/', crisisCheck)

module.exports = router
