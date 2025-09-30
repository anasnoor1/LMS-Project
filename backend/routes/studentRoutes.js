const express = require('express');
const cors = require('cors')
const router = express.Router();
const authenticateToken = require('../middlewares/authMiddleware.js')


router.use(cors())

const { signUp,
    studentData,
    updateStudent,
    deleteStudent,
    StudentSignin} = require('../controllers/studentController.js')

// Public route for student signin (no auth)
router.post(`/signin`, StudentSignin);

router.post(`/addStudent`, authenticateToken, signUp);
router.get(`/getStudents`, authenticateToken, studentData);
router.put(`/updateStudent`, authenticateToken, updateStudent);
router.delete(`/deleteStudent/:email`, authenticateToken, deleteStudent);

module.exports = router;