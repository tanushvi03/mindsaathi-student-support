const express = require('express')
const { list, info, score } = require('../controllers/assessmentController')

const router = express.Router()
router.get('/list', list)
router.post('/score', score)
router.get('/:type', info)

module.exports = router
