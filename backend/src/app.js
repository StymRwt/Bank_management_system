const express=require('express')
const dns=require('dns')
const authRoutes=require('./routes/authRoutes')
const cookieparser=require('cookie-parser')
const accountRoutes=require('./routes/accountRoutes')
const transactionRoutes=require('./routes/transactionRoutes')



dns.setServers([
    '8.8.8.8','8.8.4.4'
])


const app=express()

app.use(express.json())
app.use(cookieparser())


app.use('/api/auth',authRoutes)
app.use('/api/account',accountRoutes)
app.use('/api/transaction',transactionRoutes)

app.get('/',(req,res)=>{
    res.status(200).json({
        message:"Server is Ok"
    })
})


module.exports=app