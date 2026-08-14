const mongoose=require('mongoose')


const tokenBlackListSchema= new mongoose.Schema({
    token:{
        type:'String',
        required:"true",
        unique:"true"
    },
    blackListAt:{
        type:Date,
        default:Date.now,
        immutable:true
    }
},{
    timestamps:true
})


tokenBlackListSchema.index(
    {createdAt:1},
    {expireAfterSeconds:60*60*24*7}
)

const tokenBlackListModel=mongoose.model('blacklist',tokenBlackListSchema)

module.exports=tokenBlackListModel