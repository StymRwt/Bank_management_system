const express=require('express')
const authMiddleware=require('../middleware/authMiddleware')
const accountController=require('../controllers/accountControllers')


const router =express.Router()



router.post('/create-account',authMiddleware.authMiddleware,accountController.createAccountController)

router.get('/',authMiddleware.authMiddleware,accountController.getUserAccount)



module.exports=router