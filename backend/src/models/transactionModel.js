const mongoose=require('mongoose')


const transactionSchema= new mongoose.Schema({
    fromAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'account',
        required:[true,'Transaction must be associated with fromAccount'],
        index:true
    },

    toAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'account',
        required:[true,'Transaction must be associated with toAccount'],
        index:true
    },
    status:{
        type:String,
        enum:{
            values:['PENDING','COMPLETED','FAILED','REVERCED'],
            message:'status can be pending completed failed or reverced'
        },
        default:'PENDING'
    },

    amount:{
        type:Number,
        required:true,
        min:[0,'Transaction cannot be negative']
    },
    idempotencyKey:{
        type:String,
        required:true,
        unique:true,
        index:true
    }


},{
    timestamps:true
})

const transactionModel=mongoose.model('transaction',transactionSchema)

module.exports=transactionModel;