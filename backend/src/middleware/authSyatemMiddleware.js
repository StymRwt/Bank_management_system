const jwt=require('jsonwebtoken')
const userModel=require('../models/userModel')
const tokenBlackListModel=require("../models/tokenBlackList")


async function authSustemMiddleware(req,res,next) {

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


    try{

        const decoded=jwt.verify(token,process.env.JWT_SECRET)

        const user=await userModel.findById(decoded.userId).select("+systemUser")
        
        if(!user.systemUser){
            return res.status(403).json({
                message:'You dont have access. Forbidden'
            })
        }

        req.user=user
        next()


    }catch(error){
        console.error(error)
    }



}


module.exports={authSustemMiddleware}