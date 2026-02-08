import { useState } from 'react'
import { motion } from 'framer-motion'
import topPlayers from '../data/topPlayers.json'

const floatingPieces = [
    { piece: '♔', top: '10%', left: '5%', delay: 0 },
    { piece: '♕', top: '20%', right: '8%', delay: 2 },
    { piece: '♖', bottom: '15%', left: '10%', delay: 4 },
    { piece: '♗', top: '60%', right: '5%', delay: 1 },
    { piece: '♘', bottom: '30%', right: '15%', delay: 3 },
    { piece: '♙', top: '40%', left: '3%', delay: 5 },
]

function LandingPage({ onSearch, error }) {
    const [username, setUsername] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const playersPerPage = 12

    // Calculate pagination
    const totalPages = Math.ceil(topPlayers.length / playersPerPage)
    const indexOfLastPlayer = currentPage * playersPerPage
    const indexOfFirstPlayer = indexOfLastPlayer - playersPerPage
    const currentPlayers = topPlayers.slice(indexOfFirstPlayer, indexOfLastPlayer)

    const paginate = (pageNumber) => {
        setCurrentPage(pageNumber)
        // Smooth scroll to top of players section
        document.getElementById('top-players')?.scrollIntoView({ behavior: 'smooth' })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!username.trim()) return

        setIsLoading(true)
        await onSearch(username.trim())
        setIsLoading(false)
    }

    return (
        <div className="landing-container">
            {/* Floating chess pieces background */}
            <div className="floating-pieces">
                {floatingPieces.map((item, index) => (
                    <motion.div
                        key={index}
                        className="floating-piece"
                        style={{
                            top: item.top,
                            left: item.left,
                            right: item.right,
                            bottom: item.bottom,
                        }}
                        animate={{
                            y: [0, -30, -15, -25, 0],
                            rotate: [0, 5, -3, 3, 0],
                        }}
                        transition={{
                            duration: 20,
                            repeat: Infinity,
                            delay: item.delay,
                            ease: 'easeInOut',
                        }}
                    >
                        {item.piece}
                    </motion.div>
                ))}
            </div>

            {/* Main card */}
            <motion.div
                className="main-card"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
            >
                {/* Header */}
                <header className="header">
                    <div className="logo">
                        <span role="img" aria-label="crown">👑</span>
                        CHESS STATS
                    </div>
                    <nav className="nav-links">
                        <a href="#" className="nav-link">Home</a>
                        <a href="#" className="nav-link">About</a>
                    </nav>
                </header>

                {/* Hero Section */}
                <div className="hero-section">
                    {/* Left Panel - Chess King */}
                    <motion.div
                        className="hero-left"
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <motion.div
                            className="chess-king"
                            animate={{ y: [0, -15, 0] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                        >
                            ♚
                        </motion.div>
                    </motion.div>

                    {/* Right Panel */}
                    <div className="hero-right">
                        {/* Top section - Title */}
                        <motion.div
                            className="hero-top"
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                        >
                            <motion.div
                                className="badge"
                                animate={{ rotate: [0, 10, -10, 0] }}
                                transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                            >
                                ♟️
                            </motion.div>
                            <h1 className="hero-title">CHESS STATS</h1>
                            <p className="hero-subtitle">Your game, beautifully visualized!</p>
                        </motion.div>

                        {/* Bottom section - Input */}
                        <motion.div
                            className="hero-bottom"
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.4 }}
                        >
                            <h2 className="input-title">
                                Enter your Chess.com username<br />
                                and discover your stats!
                            </h2>
                            <form onSubmit={handleSubmit} className="input-container">
                                <input
                                    type="text"
                                    className="username-input"
                                    placeholder="username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    disabled={isLoading}
                                />
                                <motion.button
                                    type="submit"
                                    className={`generate-btn ${isLoading ? 'loading' : ''}`}
                                    disabled={isLoading || !username.trim()}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    {isLoading ? '' : 'GO!'}
                                </motion.button>
                            </form>
                            {error && (
                                <motion.div
                                    className="error-message"
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    {error}
                                </motion.div>
                            )}
                        </motion.div>
                    </div>
                </div>

                {/* Top Players Showcase */}
                <div className="top-players-section" id="top-players">
                    <h3 className="top-players-title">
                        <span>🏆</span> World Class Grandmasters
                    </h3>
                    <div className="top-players-grid">
                        {currentPlayers.map((player, index) => (
                            <motion.div
                                key={`${player.username}-${index}`}
                                className="top-player-card"
                                onClick={() => onSearch(player.username)}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                whileHover={{ scale: 1.05 }}
                            >
                                <div className="top-player-rank">#{player.rank}</div>
                                <div className="top-player-avatar-container">
                                    <img
                                        src={player.avatar}
                                        alt={player.name}
                                        className="top-player-avatar"
                                        onError={(e) => {
                                            e.target.src = 'https://www.chess.com/bundles/web/images/noavatar_l.84a92436.gif'
                                        }}
                                    />
                                </div>
                                <div className="top-player-name">{player.name}</div>
                                <div className="top-player-username">@{player.username}</div>
                                <div className="top-player-meta">
                                    {player.title && <span className="top-player-title-badge">{player.title}</span>}
                                    <span className="top-player-category">{player.category}</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="pagination">
                            <button
                                className="pagination-btn"
                                onClick={() => paginate(currentPage - 1)}
                                disabled={currentPage === 1}
                            >
                                Previous
                            </button>

                            <div className="pagination-numbers">
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i + 1}
                                        className={`page-num ${currentPage === i + 1 ? 'active' : ''}`}
                                        onClick={() => paginate(i + 1)}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>

                            <button
                                className="pagination-btn"
                                onClick={() => paginate(currentPage + 1)}
                                disabled={currentPage === totalPages}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    )
}

export default LandingPage
