import { useState } from "react";
import { searchUsers, createDirectChat } from "../api/chatApi";
import useChatStore from "../store/chatStore";

const UserSearch = () => {
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);

    const setSearchResults = useChatStore((state) => state.setSearchResults);
    const searchResults = useChatStore((state) => state.searchResults);
    const addOrUpdateChat = useChatStore((state) => state.addOrUpdateChat);
    const setSelectedChat = useChatStore((state) => state.setSelectedChat);

    const handleSearch = async () => {
        if (!query.trim()) {
            setSearchResults([]);
            return;
        }

        try {
            setLoading(true);
            const results = await searchUsers(query.trim());
            setSearchResults(results);
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenChat = async (userId) => {
        try {
            const chat = await createDirectChat(userId);
            addOrUpdateChat(chat);
            setSelectedChat(chat);
            setSearchResults([]);
            setQuery("");
        } catch (error) {
            console.error("Create direct chat failed:", error);
        }
    };

    return (
        <div className="user-search">
            <div className="search-row">
                <input
                    type="text"
                    placeholder="Search users..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <button onClick={handleSearch}>
                    {loading ? "..." : "Search"}
                </button>
            </div>

            {searchResults.length > 0 && (
                <div className="search-results">
                    {searchResults.map((user) => (
                        <div
                            key={user.id}
                            className="search-user-item"
                            onClick={() => handleOpenChat(user.id)}
                        >
                            <div>
                                <strong>{user.name}</strong>
                                <p>@{user.username}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UserSearch;