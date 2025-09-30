const express = require('express');
const router = express.Router();
const authenticateToken = require('../middlewares/authMiddleware.js');
const { createCourse, getCourses, updateCourse, deleteCourse } = require('../controllers/courseController.js');

// nh4915780@gmail.com // pw ]st/9owZ


router.post('/addCourse', authenticateToken, createCourse);
router.get('/getCourses', authenticateToken, getCourses);
router.put('/updateCourse/:id', authenticateToken, updateCourse);
router.delete('/deleteCourse/:id', authenticateToken, deleteCourse);

module.exports = router;
