const bcrypt = require("bcrypt");
const prisma = require("../config/prisma");
const generateToken = require("../utils/generateToken");
const {validationResult} = require("express-validator");


const register = async  (req, res) => {

    try {

        const errors = validationResult(req);
        if(!errors){
            res.status(400).json({
                success: false,
                message: "Validation failed",
                errors:  errors.array()
            });
        }
        
        const {name, username, email, password} = req.body;
       

        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    {email},
                    {username}
                ]
            }
        })
     

        if(existingUser){
            res.status(400).json({
                success: false,
                message: existingUser.email === email ? "Email already registered" : "Username aready taken"
            });
        }

        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);


        // creaing user
        const user = await prisma.user.create({
            data: {
                name, 
                username, 
                email,
                passwordHash
            },
            select: {
                id: true,
                name: true,
                username: true,
                email: true,
                avatar: true,
                bio: true,
                isOnline: true,
                lastSeen: true,
                createdAt: true
            }
        }) 
        
        const token = generateToken(user);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: {
                user,
                token
            }
        });    
    } catch (error) {
        console.log("Register error: ", error);
        return res.status(500).json({
            success: false,
            message: "Server error during registration",
        });
    }
};

const login = async (req, res) => {

    try {
        const errors = validationResult(req);

        if(!errors.isEmpty()){
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: errors.array()
            });
        }

        const {email, password} = req.body;

        const user = await prisma.user.findUnique({
            where: {email}
        });

        if(!user){
            return res.status(401).json({
                success: false,
                message: "Invalid email and password"
            })
        }

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if(!isPasswordValid){
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }


        const token = generateToken(user);
        return res.status(200).json({
            success: true,
            message: "Login Successful",
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    uername: user.username,
                    email: user.email,
                    avatar: user.avatar,
                    bio: user.bio,
                    isOnline: user.isOnline,
                    lastSeen: user.lastSeen,
                    createdAt: user.createAt
                },
                token
            }

        })
        
    } catch (error) {
        console.log("Login error: ", error);
        return res.status(500).json({
            success: false,
            message: "Server error during Login",
        });
    }
}


const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatar: true,
        bio: true,
        isOnline: true,
        lastSeen: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Current user fetched successfully",
      data: user
    });
  } catch (error) {
    console.error("Get me error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching user"
    });
  }
};


module.exports = {register, login, getMe};

