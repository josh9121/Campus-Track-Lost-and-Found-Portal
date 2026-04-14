const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// REGISTER
router.post("/register", async (req,res)=>{
    const {name,email,password,role} = req.body;

    if(role==="student" && !email.endsWith("@university.edu")){
        return res.status(400).json({msg:"Use campus email"});
    }

    const hashed = await bcrypt.hash(password,10);

    const user = new User({
        name,
        email,
        password: hashed,
        role,
        verified: role==="admin" ? true : false
    });

    await user.save();
    res.json({msg:"Registered successfully"});
});

// LOGIN
router.post("/login", async (req,res)=>{
    const {email,password} = req.body;

    const user = await User.findOne({email});
    if(!user) return res.status(400).json({msg:"User not found"});

    const match = await bcrypt.compare(password,user.password);
    if(!match) return res.status(400).json({msg:"Wrong password"});

    const token = jwt.sign(
        {id:user._id,role:user.role},
        process.env.JWT_SECRET,
        {expiresIn:"1h"}
    );

    res.json({token,role:user.role});
});

module.exports = router;

// ADMIN FORGOT PASSWORD
router.post("/admin-forgot", async (req,res)=>{
    const {email,newPassword} = req.body;

    const user = await User.findOne({email, role:"admin"});
    if(!user) return res.status(400).json({msg:"Admin not found"});

    const hashed = await bcrypt.hash(newPassword,10);
    user.password = hashed;
    await user.save();

    res.json({msg:"Password updated successfully"});
});

// STUDENT FORGOT PASSWORD
router.post("/student-forgot", async (req,res)=>{
    const {email,newPassword} = req.body;

    if(!email.endsWith("@university.edu")){
        return res.status(400).json({msg:"Use campus email"});
    }

    const user = await User.findOne({email, role:"student"});
    if(!user) return res.status(400).json({msg:"Student not found"});

    const hashed = await bcrypt.hash(newPassword,10);
    user.password = hashed;
    await user.save();

    res.json({msg:"Password reset successful"});
});
