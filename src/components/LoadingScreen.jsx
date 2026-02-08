import { motion } from 'framer-motion'

const loadingMessages = [
    { emoji: '♟️', text: 'Moving pawns...' },
    { emoji: '♞', text: 'Galloping knights...' },
    { emoji: '♝', text: 'Diagonal bishops...' },
    { emoji: '♜', text: 'Activating rooks...' },
    { emoji: '♛', text: 'Summoning the queen...' },
    { emoji: '♚', text: 'Protecting the king...' },
]

function LoadingScreen({ message }) {
    const randomPiece = loadingMessages[Math.floor(Math.random() * loadingMessages.length)]

    return (
        <div className="loading-screen">
            <motion.div
                className="loading-spinner"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                <div className="loading-text">{message || 'Loading...'}</div>
                <motion.div
                    className="loading-subtext"
                    key={message}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ textAlign: 'center', marginTop: '8px' }}
                >
                    {randomPiece.emoji} {randomPiece.text}
                </motion.div>
            </motion.div>
        </div>
    )
}

export default LoadingScreen
