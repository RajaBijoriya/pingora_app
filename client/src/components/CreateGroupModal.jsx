import { searchUsers, createGroupChat } from "../api/chatApi";
import useChatStore from "../store/chatStore";
import { useState, useEffect } from "react";

const CreateGroupModel = ({open, onClose}) => {
    const addOrUpdateChat = useChatStore((state) => state.addOrUpdateChat);
    const setSelectedChat = useChatStore((state) => state.setSelectedChat);

    const [groupName, setGroupName] = useState("");
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if(!open) {
            setGroupName("");
            setQuery("");
            setResults([]);
            setSelectedUsers([]);
        }

    }, [open]);

    const handleSearch = async () => {
        if(!query.trim()){
            setResults([]);
            return;
        }

        try {
            const users = await searchUsers(query.trim());
            setResults(users);
        } catch (error) {
            console.error("Group user search failed: ",error);
        }
    }

    const toggleUser = (user) => {
        const exists = selectedUsers.some((u) => u.id === user.id)

        if(exists) {
            setSelectedUsers((prev) => prev.filter((u) => u.id !== user.id));
        }
        else {
            setSelectedUsers((prev) => [...prev, user]);
        }
    };

    const handleCreateGroup = async () => {
        if(!groupName.trim() || selectedUsers.length === 0) return;

        try {
            setLoading(true);
            const chat = await createGroupChat({
                name: groupName.trim(),
                memberIds: selectedUsers.map((u) => u.id)
            });

            addOrUpdateChat(chat);
            setSelectedChat(chat);
            onClose();
            
        } catch (error) {
            console.error("Create group failed:", error);
            alert(error.response?.data?.message || "Failed to create group chat")
        }
        finally{
            setLoading(false);
        }
    };
    if(!open) return null;

    return (
        <div className="model-overlay">
          <div className="model-card">
            <h3>Create Group</h3>
            <input type="text"
            placeholder="Group name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
             />

             <div className="search-row">
                <input type="text"
                placeholder="Search users"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                 />

                 <button onClick={handleSearch} >Search</button>
             </div>

             <div className="selected-users">
                {selectedUsers.map((user) => (
                    <span key={user.id} className="selected-pill" >
                        {user.name}
                    </span>
                ))}
             </div>


             <div className="search-results">
                {results.map((user) => {
                    const selected = selectedUsers.some((u) => u.id === user.id);
                    return (
                        <div
                        key={user.id}
                        className={`search-user-item ${selected ? "active": ""}`}
                        onClick={() => toggleUser(user)}
                        >
                            <strong>{user.name}</strong>
                            <p>@{user.username}</p>
                        </div>
                    )
                })}
             </div>

             <div className="modal-actions">
              <button onClick={onClose}>Cancel</button>
              <button onClick={handleCreateGroup} disabled={loading}>
                {loading ? "Creating..." : "Create"}
              </button>
             </div>
          </div>

        </div>
    )

}


export default CreateGroupModel;