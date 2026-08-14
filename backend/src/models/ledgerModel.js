const mongoose=require('mongoose')

const ledgerSchema=new mongoose.Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'account',
        required:true,
        index:true,
        immutable:true
    },
    amount:{
        type:Number,
        required:true,
         immutable:true
    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'transaction',
        required:true,
        index:true,
        immutable:true
    },
    type:{
        type:String,
        enum:{
            values:['CREDIT','DEBIT'],
            message:'Money can either credit or debit'
        },
        required:true,
        immutable:true
    }



})



function preventLedgerModificaton (){
    throw new Error ('Ledger entry are immutable,cannot be modified')
}

ledgerSchema.pre('findOneAndDelete',preventLedgerModificaton)
ledgerSchema.pre('findOneAndReplace',preventLedgerModificaton)
ledgerSchema.pre('findOneAndUpdate',preventLedgerModificaton)
ledgerSchema.pre('updateOne',preventLedgerModificaton)
ledgerSchema.pre('deleteOne',preventLedgerModificaton)
ledgerSchema.pre('updateMany',preventLedgerModificaton)
ledgerSchema.pre('deleteMany',preventLedgerModificaton)



const ledgerModel=mongoose.model('ledger',ledgerSchema)


module.exports=ledgerModel;