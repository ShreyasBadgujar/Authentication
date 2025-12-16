import cookieParser from 'cookie-parser';
import express from 'express';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';
import userModel from './models/user.js';
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const app = express();

const __filename= fileURLToPath(import.meta.url);
const __dirname= dirname(__filename);

app.set("view engine","ejs")
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(express.static(path.join(__dirname,'public')))
app.use(cookieParser())

app.get('/', (req, res) => {
  res.render('index');
})

app.post('/create', (req,res)=>{
    const{ username,email,password ,age}=req.body

    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt,async(err,hash)=>{
             const newUser = await userModel.create({
                username,
                email,
                password: hash,
                age
            })
            
            let token = jwt.sign({email:email},"secret")
            res.cookie("token",token)
            res.send(newUser)
        })
    })
   
    
})

app.post('/login',(req,res)=>{
    const {email,password} = req.body

    const user = userModel.findOne({email:email})
    if(!user) return res.send("something went wrong")

    bcrypt.compare(password,user.password,(err,result)=>{
      if(result) {
        let token = jwt.sign({email:email},"secret")
        res.cookie("token",token)
        res.send('yes you can login')
      }
      else res.send('invalid Cerdantial')
    })
})
app.get('/login',(req,res)=>{
    res.render('login')
})
app.get('/logout',function(req,res){
    res.cookie("token","")
    res.redirect('/')
})
app.listen(3000,()=>{
    console.log("Server is Running on 3000")
})