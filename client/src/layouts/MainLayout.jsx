const MainLayout = ({ sidebar, content, header }) => {
    return (
        <div className="app-shell">
            <aside className="sidebar">{sidebar}</aside>

            <main className="main-content">
                <div className="main-header">{header}</div>
                <div className="main-body">{content}</div>
            </main>
        </div>
    );
};

export default MainLayout;