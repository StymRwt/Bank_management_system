const express=require('express')
const authControllers=require('../controllers/authControllers')


const router=express.Router()


router.post('/register',authControllers.registerUserController)
router.post('/login',authControllers.loginUserController)

router.post('/logout',authControllers.logoutController)




module.exports=router