const prisma = require("../config/prisma");

const searchUsers = async (req, res) => {
    try {
    const currentUserId = req.user.userId;
    const search = req.query.q?.trim() || "";

       
    const users = await prisma.user.findMany({
        where: {
            id: {
                not: currentUserId
            },
            OR : [
                
                {
                    name: {
                        contains: search,
                        mode: "insensitive"
                    }
                },
                {
                    username: {
                        contains: search,
                        mode: "insensitive"
                    }
                },
                {
                    email: {
                        contains: search,
                        mode: "insensitive"
                    }
                }
                
            ]
        },
        select : {
            id: true,
            name: true,
            username: true,
            email: true,
            avatar: true,
            bio: true,
            isOnline: true,
            lastSeen: true,
            createdAt: true
        },
        take: 20
    });
   

    return res.status(200).json({
        success: true,
        message: "User fetched successful",
        data: users
    })        
    } catch (error) {
        console.error("Search User error:", error);
        return res.status(400).json({
            success: false,
            message: "Server error while searching user"
        });
    }
};

const getUserById = async (req, res) => {
    try {
        const {id} = req.params;
        const user = await prisma.user.findUnique({
            where: {
               id
            },
            select : {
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

        if(!user){
            console.log("User not found");
            return res.status(404).json({
                success: false,
                message: "User not found"
            })
        }

        return res.status(200).json({
            success: true,
            message: "User fetch successful",
            data: user
        })
    } catch (error) {
        console.error("Get user by Id error: ", error);
        res.status(400).josn({
            success: false,
            message: "Server error while fetching user"
        })
    }
}


module.exports = {searchUsers, getUserById}