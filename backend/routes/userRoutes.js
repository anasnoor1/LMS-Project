const express = require('express');
const cors = require('cors')
const router = express.Router();

const { signinMiddleware, validatePassword, emailValidation } = require('../middlewares/middlewares.js')
const { signUp, signIn, deleteUser, updateUser, getUsers } = require('../controllers/userController.js')



router.use(cors())

router.get(`/getUsers`, getUsers)

router.post(`/signup`, emailValidation, validatePassword, signUp);


router.post(`/signin`, signinMiddleware, signIn);
router.delete(`/delete/:email`, deleteUser);
router.put(`/update`, updateUser);

module.exports = router;