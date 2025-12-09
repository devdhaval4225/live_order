const router = require('express').Router();
const { verifyUser } = require("../middleware/user.auth");


const { register } = require("../controller/auth/register");
const { login } = require("../controller/auth/login");
const { logout } = require("../controller/auth/logout");


router.post('/register', register);
router.post('/login', login);
router.get('/logout', verifyUser,logout);


module.exports = router;
