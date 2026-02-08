/**
 * Chess.com API Service
 * Fetches player data from Chess.com public API
 */

const BASE_URL = 'https://api.chess.com/pub'

/**
 * Fetch complete player data including profile, stats, and recent games
 */
export async function fetchPlayerData(username) {
    const normalizedUsername = username.toLowerCase()

    try {
        // Fetch profile and stats in parallel
        const [profileRes, statsRes, archivesRes] = await Promise.all([
            fetch(`${BASE_URL}/player/${normalizedUsername}`),
            fetch(`${BASE_URL}/player/${normalizedUsername}/stats`),
            fetch(`${BASE_URL}/player/${normalizedUsername}/games/archives`)
        ])

        // Check if player exists
        if (!profileRes.ok) {
            if (profileRes.status === 404) {
                throw new Error(`Player "${username}" not found. Please check the username.`)
            }
            throw new Error('Failed to fetch player profile')
        }

        const profile = await profileRes.json()
        const stats = statsRes.ok ? await statsRes.json() : {}
        const archives = archivesRes.ok ? await archivesRes.json() : { archives: [] }

        // Fetch last 3 months of games for analysis
        const games = await fetchRecentGames(archives.archives, 3)

        return {
            profile,
            stats,
            games,
            username: normalizedUsername
        }
    } catch (error) {
        console.error('API Error:', error)
        throw error
    }
}

/**
 * Fetch games from the last N months
 */
async function fetchRecentGames(archives, monthsBack = 3) {
    if (!archives || archives.length === 0) {
        return []
    }

    // Get last N archive URLs
    const recentArchives = archives.slice(-monthsBack)
    const allGames = []

    for (const archiveUrl of recentArchives) {
        try {
            const response = await fetch(archiveUrl)
            if (response.ok) {
                const data = await response.json()
                allGames.push(...(data.games || []))
            }
        } catch (error) {
            console.warn('Failed to fetch archive:', archiveUrl)
        }
    }

    return allGames
}

/**
 * Parse country code from URL
 */
export function parseCountry(countryUrl) {
    if (!countryUrl) return null
    const match = countryUrl.match(/\/country\/(\w+)$/)
    return match ? match[1] : null
}

/**
 * Format timestamp to readable date
 */
export function formatDate(timestamp) {
    if (!timestamp) return 'Unknown'
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    })
}
