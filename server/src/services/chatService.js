const prisma = require("../config/prisma");

const sortUserIds = (id1, id2) => {
    return [id1, id2].sort();
};


const createOrGetDirectChat = async (currentUserId, targetUserId) => {
    if (currentUserId === targetUserId) {
        throw new Error("You cannot create a chat with yourself");
    }

    const targetUser = await prisma.user.findUnique({
        where: { id: targetUserId }
    });

    if (!targetUser) {
        throw new Error("Target user not found");
    }

    const [user1Id, user2Id] = sortUserIds(currentUserId, targetUserId);

    const existingDirectChat = await prisma.directChat.findUnique({
        where: {
            user1Id_user2Id: {
                user1Id,
                user2Id
            }
        },
        include: {
            chat: {
                include: {
                    members: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    username: true,
                                    email: true,
                                    avatar: true,
                                    bio: true,
                                    isOnline: true,
                                    lastSeen: true
                                }
                            }
                        }
                    }
                }
            }
        }
    });

    if (existingDirectChat) {
        return existingDirectChat.chat;
    }

    const newChat = await prisma.chat.create({
        data: {
            type: "direct",
            createdBy: currentUserId,
            members: {
                create: [
                    {
                        userId: currentUserId,
                        role: "member"
                    },
                    {
                        userId: targetUserId,
                        role: "member"
                    }
                ]
            },
            directChat: {
                create: {
                    user1Id,
                    user2Id
                }
            }
        },
        include: {
            members: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                            email: true,
                            avatar: true,
                            bio: true,
                            isOnline: true,
                            lastSeen: true
                        }
                    }
                }
            }
        }
    });

    return newChat;
};

const getChatMembership = async (chatId, userId) => {
    return prisma.chatMember.findFirst({
        where: {
            chatId, userId
        }
    })
}


const ensureChatMember = async (chatId, userId) => {
    const membership = await getChatMembership(chatId, userId);

    if(!membership){
        throw new Error("You are not a memeber of this chat");
    }

    return membership;
}



const ensureGroupChat = async (chatId) => {
    const chat = prisma.chat.findUnique({
        where: {
            id: chatId
        },
        include: {
            member: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                            email: true,
                            avatar: true,
                            bio: true,
                            isOnline: true,
                            lastSeen: true

                        }
                    }
                }
            }
        }
    });

    if(!chat){
        throw new Error("Chat not found");
    }

    if(chat.type !== "group"){
        throw new Error("This action is allowed only for group chats");
    }
    
    return chat;
}


const ensureGroupAdminOrOwner = async (chatId, userId) => {
    const membership = await ensureChatMember(chatId, userId);

    if(!["owner", "admin"].includes(membership.role)){
        throw new Error("Only Group admin or owner can perform this action")
    }

    return membership;
}


const createGroupChat = async ({currentUserId, name, memberIds = []}) => {
    const uniqueMemberIds = [...new Set(memberIds)].filter((id) => id && id !== currentUserId)
    if(uniqueMemberIds.length < 1){
        throw new Error("At least one other member is required to create group");
    }

    const users = await prisma.user.findMany({
        where: {
            id: {
                in: uniqueMemberIds
            }
        },
        select: {
            id: true
        }
    })

    if(users.length !== uniqueMemberIds.length){
        throw new Error("One or more selected user do not exist");
    }


    const groupChat = await prisma.chat.create({
        data: {
            type: "group",
            name: name.trim(),
            createdBy: currentUserId,
            members: {
                create: [
                    {
                        userId: currentUserId,
                        role: "owner"
                    },
                    ...uniqueMemberIds.map((userId) => ({
                        userId, 
                        role: "member"
                    }))
                ]
            }
        },
        include: {
            members: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                            email: true,
                            avatar: true,
                            bio: true,
                            isOnline: true,
                            lastSeen: true
                        }
                    }
                }
            }
        }
    });

    return groupChat;

}


const renameGroupChat = async ({chatId, currentUserId, name}) => {
    await ensureGroupChat(chatId)
    await ensureGroupAdminOrOwner(chatId, currentUserId);


    const updateChat = await prisma.chat.update({
        where: {
          id: chatId
        },
        data: {
            name: name.trim(),
        },
        include: {
            members: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                            email: true,
                            avatar: true,
                            bio: true,
                            isOnline: true,
                            lastSeen: true
                        }
                    }
                }
            }
        }
    });

    return updateChat;

}

const addGroupMembers = async ({chatId, currentUserId, memberIds}) => {
    const chat = await ensureGroupChat(chatId);
    await ensureGroupAdminOrOwner(chatId, currentUserId);


    const uniqueMemberIds = [...new Set(memberIds)].filter(Boolean);
    if(uniqueMemberIds.length === 0){
         throw new Error("At least one memberId is required");
    }


    const existingMemberIds = new Set(chat.member.map((member) => member.user.id));

    const newMemberIds = uniqueMemberIds.filter((id) => !existingMemberIds.has(id));

    if(newMemberIds.length === 0){
        throw new Error("All selected users are already in the group");
    }

    const users = await prisma.user.findMany({
        where: {
            id: {
                in: newMemberIds
            }
        }
        ,
        select: {id: true}
    })



    if(users.length !== newMemberIds.length){
        throw new Error("One or more selected users do not exists");
    }


    await prisma.chatMember.createMany({
        data: newMemberIds.map((userId) => ({
            chatId, 
            userId,
            role : "member"
        })),
        skipDuplicates: true
    })

        const updateChat = await prisma.chat.findUnique({
            where: {id: chatId},
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                username: true,
                                email: true,
                                avatar: true,
                                bio: true,
                                isOnline: true,
                                lastSeen: true
                            }
                        }
                    }
                }
            }
        })

        return updateChat;

}


const removeGroupMember = async ({chatId, currentUserId, targetUserId}) => {
    const chat = await ensureGroupChat(chatId);
    const actingMember = await ensureGroupAdminOrOwner(chatId, currentUserId);

    const targerMembership = await prisma.chatMember.findFirst({
        where: {
            chatId,
            userId: targetUserId
        }
    })

    
    if(!targetMembership){
        throw new Error("Targer user is not a member of this group");
    }
    
    if(targetMembership.role === "owner"){
        throw new Error("Owner cannot be removed from the group");
    }

    if(actingMember.rote === "admin" && targetMembership.role === "admin"){
        throw new Error("Admin cannot remove another admin");
    }

    await prisma.chatMember.delete({
        where: {
            chatId_userId: {
                chatId,
                userId: targetUserId
            }
        }
    })


    const updateChat = await prisma.chat.findUnique({
        where: { id: chat.id },
        include: {
            members: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                            email: true,
                            avatar: true,
                            bio: true,
                            isOnline: true,
                            lastSeen: true
                        }
                    }
                }
            }
        }
    })

    return updateChat;

}


const leaveGroupChat = async ({chatId, currentUserId}) => {
    await ensureGroupChat(chatId);
    const membership = await ensureChatMember(chatId, currentUserId);
    if(membership.role === "owner"){
        throw new Error("Owner cannot remove the group,Transfer ownership first");
    }

    await prisma.chatMember.delete({
        where: {
            chatId_userId: {
                chatId,
                userId: currentUserId
            }
        }
    })
    return {
        success: true
    }
}

module.exports = {
    createOrGetDirectChat,
    getChatMembership,
    ensureChatMember,
    ensureGroupChat,
    ensureGroupAdminOrOwner,
    createGroupChat,
    renameGroupChat,
    addGroupMembers,
    removeGroupMember,
    leaveGroupChat
};