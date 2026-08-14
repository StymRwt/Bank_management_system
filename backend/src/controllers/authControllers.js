const userModel = require("../models/userModel");
const jwt=require('jsonwebtoken')
const emailServices=require('../services/emailServices');
const tokenBlackListModel = require("../models/tokenBlackList");




async function registerUserController(req,res){

    const {name ,email,password}=req.body;

    // user already exist or not 

    const isUserAlreadyExist=await userModel.findOne({email})

    if(isUserAlreadyExist){
        return res.status(422).json({
            message:'User already exist with this email'
        })
    }

    const user=await userModel.create({
        name,email,password
    })


    const token =jwt.sign({
        userId:user._id
    },process.env.JWT_SECRET,
        {expiresIn:'7d'}
    )

    res.cookie('token',token)

    res.status(201).json({
        message:"user register successfully",
        user:{
            name:user.name,
            email:user.email
        }
    })


   


}


async function loginUserController(req,res){
    const {email,password}=req.body

    const user=await userModel.findOne({email}).select('+password');

    if(!user){
        return res.status(401).json({
            message:"Invalid credentials"
        })
    }

    const isValidPassword=await user.comparePassword(password)

    if(!isValidPassword){
         return res.status(401).json({
            message:"Invalid credentials"
        })
    }

    
    const token =jwt.sign({
        userId:user._id
    },process.env.JWT_SECRET,
        {expiresIn:'7d'}
    )

    res.cookie('token',token)

    res.status(200).json({
        message:"user login successfully",
        user:{
            name:user.name,
            email:user.email
        }
    })




}


async function logoutController(req,res){
    const token=req.cookies.token || req.header.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            message:'Unauthorization'
        })
 
    }

    const blackListToken=await tokenBlackListModel.create({
        token:token
    })

    if(!blackListToken){
         return res.status(401).json({
            message:'Unauthorization'
        })
    }


    res.clearCookie('token')


    res.status(200).json({
        message:"User is Logout Successfully"
    })


}


module.exports={
    registerUserController,
    loginUserController,
    logoutController
}