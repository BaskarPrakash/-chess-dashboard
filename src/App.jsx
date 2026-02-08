import { useState } from 'react'
import LandingPage from './components/LandingPage'
import Dashboard from './components/Dashboard'
import LoadingScreen from './components/LoadingScreen'
import { fetchPlayerData } from './services/chessApi'
import { calculateStats } from './utils/statsCalculator'

function App() {
    const [view, setView] = useState('landing') // 'landing', 'loading', 'dashboard'
    const [playerData, setPlayerData] = useState(null)
    const [stats, setStats] = useState(null)
    const [error, setError] = useState(null)
    const [loadingMessage, setLoadingMessage] = useState('')

    const handleSearch = async (username) => {
        setError(null)
        setView('loading')
        setLoadingMessage('Finding player profile...')

        try {
            setLoadingMessage('Fetching player data...')
            const data = await fetchPlayerData(username)
            setPlayerData(data)

            setLoadingMessage('Crunching the numbers...')
            const calculatedStats = calculateStats(data)
            setStats(calculatedStats)

            setLoadingMessage('Preparing your dashboard...')
            await new Promise(resolve => setTimeout(resolve, 500))

            setView('dashboard')
        } catch (err) {
            setError(err.message || 'Failed to fetch player data')
            setView('landing')
        }
    }

    const handleBack = () => {
        setView('landing')
        setPlayerData(null)
        setStats(null)
    }

    if (view === 'loading') {
        return <LoadingScreen message={loadingMessage} />
    }

    if (view === 'dashboard' && playerData && stats) {
        return <Dashboard playerData={playerData} stats={stats} onBack={handleBack} />
    }

    return <LandingPage onSearch={handleSearch} error={error} />
}

export default App
