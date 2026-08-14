const accountModel=require('../models/accountModel')
const transactionModel=require('../models/transactionModel')
const mongoose=require('mongoose')
const ledgerModel=require('../models/ledgerModel')
const userModel = require('../models/userModel')







async function createTransactionController(req,res){


    const {fromAccount,toAccount,amount,idempotencyKey}=req.body

    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"fromAccount ,toAccount,amount and idempotencyKey are require"
        })
    }

    

    // check fromAccount and toAccount are valid or not 

    const fromUserAccount=await accountModel.findOne({
        _id:fromAccount
    })

    const toUserAccount =await accountModel.findOne({
        _id:toAccount
    })



    if(!fromUserAccount ||!toUserAccount){
        return res.status(400).json({
            message:'fromAccount and toAccount are required for transaction'
        })
    }



    // check account status
    
    if(fromUserAccount.status!=='ACTIVE' || toUserAccount.status!=='ACTIVE'){
        return res.status(400).json({
            message:'fromAccount and toAccount status are not active'
        })
    }



    // validate idempotencyKey

    const isTransactionAlreadyExist=await transactionModel.findOne({
        idempotencyKey:idempotencyKey
    })

    if(isTransactionAlreadyExist){

        if(isTransactionAlreadyExist.status==="COMPLETED"){
            return res.status(200).json({
                message:'Transaction is already completed',
                transaction:isTransactionAlreadyExist
            })
        }

        if(isTransactionAlreadyExist.status==="PENDING"){
            return res.status(200).json({
                message:'Transaction is pending',
             
            })
        }

        if(isTransactionAlreadyExist.status==="FAILED"){
            return res.status(400).json({
                message:'Transaction is failed',
                
            })
        }

        if(isTransactionAlreadyExist.status==="REVERCED"){
            return res.status(500).json({
                message:'Transaction is reversed',
             
            })
        }

    
    }
    

    // Sender balance is sufficient or not for transaction


    const balance =await fromUserAccount.getBalance()

    if(!balance>amount){
        return res.status(400).json({
            message:`Insufficient balance. Current balance is ${balance} and requested amount is ${amount}`
        })
    }




    // Create transaction


    const session =await mongoose.startSession()
    session.startTransaction()



    let transaction 

    try{
         transaction= (await transactionModel.create([
        
        {fromAccount,
        toAccount,
        amount,
        idempotencyKey
        }

    ],{session}))[0]


    // debit Ledger entry

    const debitLedgerEntry=await ledgerModel.create([
        {
            account: fromAccount,
            amount:amount,
            transaction:transaction._id,
            type:'DEBIT'
        }
    ], {session})

    const creditLedgerEntry=await ledgerModel.create([
        {
            account: toAccount,
            amount:amount,
            transaction:transaction._id,
            type:'CREDIT'
        }
    ], {session})

    transaction.status = "COMPLETED"
    await transaction.save({ session })

    await session.commitTransaction()
    session.endSession()


   


    
    }catch(error){
        console.log(error)
        return res.status(400).json({
            message:'ERROR during transaction'
        })
    }

   


     return res.status(200).json({
        message:"Transaction successfully",
        transaction
    })



}           



async function systemUserTransaction(req,res){

    const {toAccount,amount,idempotencyKey}=req.body

    // validation 

    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"toAccount ,amount is required"
        })
    }


    // user exist karta hai ya nahi

    const toUserAccount=await accountModel.findOne({
        _id:toAccount
    })

    if(!toUserAccount){
         return res.status(400).json({
            message:"toAccount  is required"
        })
    }


    const fromUserAccount=await accountModel.findOne({
        
        user:req.user._id
    })

    if(!fromUserAccount){
        return res.status(400).json({
            message:"fromAccount  is required"
        }) 
    }



    // validate idempotencyKey

    const isTransactionAlreadyExist=await transactionModel.findOne({
        idempotencyKey:idempotencyKey
    })


    if(isTransactionAlreadyExist){

        if(isTransactionAlreadyExist.status==="COMPLETED"){
            return res.status(200).json({
                message:'Transaction is already completed',
                transaction:isTransactionAlreadyExist
            })
        }

        if(isTransactionAlreadyExist.status==="PENDING"){
            return res.status(200).json({
                message:'Transaction is pending',
             
            })
        }

        if(isTransactionAlreadyExist.status==="FAILED"){
            return res.status(400).json({
                message:'Transaction is failed',
                
            })
        }

        if(isTransactionAlreadyExist.status==="REVERCED"){
            return res.status(500).json({
                message:'Transaction is reversed',
             
            })
        }

    
    }

    // transaction prosess start karte hai 

   
    //--> PHELAI SESSION START KARTE HAI 


    const session =await mongoose.startSession()
    session.startTransaction()


    let transaction

    try{
        transaction =(await transactionModel.create([
        {
        fromAccount:fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status:'PENDING'
        }

        ], {session}))[0]


     //ledger entry

         const debitLedgerEntry= await ledgerModel.create([
         {
        account:fromUserAccount._id,
        amount:amount,
        transaction:transaction._id,
        type:'DEBIT'
         }
         ],{session})



        const creditLedgerEntry= await ledgerModel.create([
            {
        account:toUserAccount._id,
        amount:amount,
        transaction:transaction.id,
        type:'CREDIT'
            }
        
        ],{session})


        transaction.status="COMPLETED"
        await transaction.save({session})


        await session.commitTransaction()
        session.endSession()


    }catch(error){
        console.error(error)
    }
   
    
    return res.status(200).json({
        message:"Initail fund transacton completed"
    })


}




async function getBalanceController(req,res){
    
    const {accountId}=req.params

    const account =await accountModel.findOne({
        _id:accountId,
        user:req.user._id
    })


    console.log("accountId:", accountId)
console.log("userId:", req.user._id)
    if(!account){
        return res.status(400).json({
            message:"Account not found"
        })
    }
    
    const accountBalance=await account.getBalance()

    res.status(200).json({
        accountId:account._id,
        balance:accountBalance
    })


}





module.exports={
    createTransactionController,
    getBalanceController,
    systemUserTransaction
}