const accountModel = require("../models/accountModel")



async function createAccountController(req,res) {

    const user=req.user
    
    const account=await accountModel.create({
        user:user._id
    })


    res.status(201).json({
        account
    })



}




async function getUserAccount(req,res) {
    const allUserAccount=await accountModel.find({
        user:req.user._id
    })
    res.status(200).json({
        allUserAccount
    })
}

module.exports={
    createAccountController,
    getUserAccount
}