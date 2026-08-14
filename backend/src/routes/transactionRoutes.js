const express=require('express')
const createTransactionController=require('../controllers/createTransactionController')
const authMiddleware= require('../middleware/authMiddleware')
const authSystemMiddleware=require('../middleware/authSyatemMiddleware')


const router=express.Router()



router.post('/create-transaction',authMiddleware.authMiddleware,createTransactionController.createTransactionController)



router.post('/systrmUser',authSystemMiddleware.authSustemMiddleware,createTransactionController.systemUserTransaction)


router.get('/balance/:accountId',authMiddleware.authMiddleware,createTransactionController.getBalanceController)




module.exports=router