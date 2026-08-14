const jwt=require('jsonwebtoken')
const userModel = require('../models/userModel')
const tokenBlackListModel = require('../models/tokenBlackList')



async function authMiddleware (req,res,next){

    const token=req.cookies.token || req.header.authorization?.split(" ") [1]

    if(!token){
        return res.status(401).json({
            message:'Unauthorize'
        })
    }

    const isTokenBlackListed=await tokenBlackListModel.findOne({
        token
    })

    if(isTokenBlackListed){
        return res.status(401).json({
            message:'Unauthorization'
        })
    }

    try {
        
        const decoded=jwt.verify(token,process.env.JWT_SECRET)

        const user=await userModel.findById(decoded.userId)

        req.user=user

        return next()

    } catch (error) {
        console.error(error)
    }
    



}

module.exports={authMiddleware}