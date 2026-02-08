/**
 * Enhanced Statistics Calculator V2
 * Processes Chess.com data into comprehensive statistics including:
 * - Performance metrics
 * - Chaos & Comedy metrics
 * - Color analysis
 * - Activity patterns
 * - Personality profiling
 */

/**
 * Main function to calculate all stats from player data
 */
export function calculateStats(playerData) {
    const { profile, stats, games } = playerData

    // Pre-calculate PGN analysis for multiple uses
    const pgnAnalysis = analyzePGNPatterns(games, profile.username)

    return {
        // Rating stats
        ratings: calculateRatings(stats),

        // Game results
        results: calculateGameResults(stats),

        // Color performance (White vs Black)
        colorStats: analyzeColorPerformance(games, profile.username),

        // Recent games analysis
        recentGames: analyzeRecentGames(games, profile.username),

        // Opening analysis
        openings: analyzeOpenings(games, profile.username),

        // Time control breakdown
        timeControls: calculateTimeControlStats(stats),

        // Chaos & Comedy metrics
        chaosMetrics: calculateChaosMetrics(games, profile.username),

        // Fun/Personality metrics
        personality: calculatePersonality(stats, games, profile.username),

        // Activity stats (for heatmap)
        activity: calculateActivity(games),

        // Game termination analysis
        terminations: analyzeTerminations(games, profile.username),

        // Opponent analysis
        opponents: analyzeOpponents(games, profile.username),

        // Achievements/Badges
        achievements: calculateAchievements(stats, games, profile.username),

        // V3: PGN-based analysis
        castling: pgnAnalysis.castling,
        queenMoves: pgnAnalysis.queenMoves,
        mostCommonOpponents: findMostCommonOpponents(games, profile.username),

        // Overall summary
        summary: calculateSummary(stats, games)
    }
}

/**
 * Extract ratings for each time control
 */
function calculateRatings(stats) {
    const timeControls = ['chess_rapid', 'chess_blitz', 'chess_bullet', 'chess_daily']
    const ratings = {}

    for (const tc of timeControls) {
        if (stats[tc]) {
            const data = stats[tc]
            ratings[tc.replace('chess_', '')] = {
                current: data.last?.rating || 0,
                best: data.best?.rating || 0,
                bestDate: data.best?.date || null,
                record: {
                    wins: data.record?.win || 0,
                    losses: data.record?.loss || 0,
                    draws: data.record?.draw || 0
                }
            }
        }
    }

    return ratings
}

/**
 * Calculate overall game results
 */
function calculateGameResults(stats) {
    let totalWins = 0
    let totalLosses = 0
    let totalDraws = 0

    const timeControls = ['chess_rapid', 'chess_blitz', 'chess_bullet', 'chess_daily']

    for (const tc of timeControls) {
        if (stats[tc]?.record) {
            totalWins += stats[tc].record.win || 0
            totalLosses += stats[tc].record.loss || 0
            totalDraws += stats[tc].record.draw || 0
        }
    }

    const totalGames = totalWins + totalLosses + totalDraws

    return {
        wins: totalWins,
        losses: totalLosses,
        draws: totalDraws,
        total: totalGames,
        winRate: totalGames > 0 ? ((totalWins / totalGames) * 100).toFixed(1) : 0,
        drawRate: totalGames > 0 ? ((totalDraws / totalGames) * 100).toFixed(1) : 0,
        lossRate: totalGames > 0 ? ((totalLosses / totalGames) * 100).toFixed(1) : 0
    }
}

/**
 * Analyze performance by color (White vs Black)
 */
function analyzeColorPerformance(games, username) {
    if (!games || games.length === 0) {
        return {
            white: { games: 0, wins: 0, losses: 0, draws: 0, winRate: 0 },
            black: { games: 0, wins: 0, losses: 0, draws: 0, winRate: 0 },
            preferredColor: 'None'
        }
    }

    const normalizedUsername = username.toLowerCase()
    const white = { games: 0, wins: 0, losses: 0, draws: 0 }
    const black = { games: 0, wins: 0, losses: 0, draws: 0 }

    for (const game of games) {
        const isWhite = game.white?.username?.toLowerCase() === normalizedUsername
        const playerResult = isWhite ? game.white?.result : game.black?.result

        const colorStats = isWhite ? white : black
        colorStats.games++

        if (playerResult === 'win') {
            colorStats.wins++
        } else if (['checkmated', 'timeout', 'resigned', 'lose', 'abandoned'].includes(playerResult)) {
            colorStats.losses++
        } else {
            colorStats.draws++
        }
    }

    white.winRate = white.games > 0 ? ((white.wins / white.games) * 100).toFixed(1) : 0
    black.winRate = black.games > 0 ? ((black.wins / black.games) * 100).toFixed(1) : 0

    const preferredColor = parseFloat(white.winRate) > parseFloat(black.winRate) ? 'White' :
        parseFloat(black.winRate) > parseFloat(white.winRate) ? 'Black' : 'Balanced'

    return { white, black, preferredColor }
}

/**
 * Analyze recent games for trends
 */
function analyzeRecentGames(games, username) {
    if (!games || games.length === 0) {
        return {
            count: 0,
            winStreak: 0,
            lossStreak: 0,
            currentStreak: { type: 'none', count: 0 },
            recentResults: [],
            bestStreak: 0
        }
    }

    const normalizedUsername = username.toLowerCase()
    let currentStreak = { type: 'none', count: 0 }
    let maxWinStreak = 0
    let maxLossStreak = 0
    let tempWinStreak = 0
    let tempLossStreak = 0
    const recentResults = []
    const streakHistory = []

    // Analyze last 50 games
    const recentGames = games.slice(-50).reverse()

    for (const game of recentGames) {
        const isWhite = game.white?.username?.toLowerCase() === normalizedUsername
        const playerResult = isWhite ? game.white?.result : game.black?.result

        let result
        if (playerResult === 'win') {
            result = 'W'
            tempWinStreak++
            if (tempLossStreak > 0) {
                streakHistory.push({ type: 'loss', count: tempLossStreak })
            }
            tempLossStreak = 0
            maxWinStreak = Math.max(maxWinStreak, tempWinStreak)
        } else if (['checkmated', 'timeout', 'resigned', 'lose', 'abandoned'].includes(playerResult)) {
            result = 'L'
            tempLossStreak++
            if (tempWinStreak > 0) {
                streakHistory.push({ type: 'win', count: tempWinStreak })
            }
            tempWinStreak = 0
            maxLossStreak = Math.max(maxLossStreak, tempLossStreak)
        } else {
            result = 'D'
            if (tempWinStreak > 0) {
                streakHistory.push({ type: 'win', count: tempWinStreak })
            }
            if (tempLossStreak > 0) {
                streakHistory.push({ type: 'loss', count: tempLossStreak })
            }
            tempWinStreak = 0
            tempLossStreak = 0
        }

        recentResults.push(result)
    }

    // Calculate current streak from most recent game
    if (recentResults.length > 0) {
        const firstResult = recentResults[0]
        let streakCount = 0
        for (const r of recentResults) {
            if (r === firstResult) {
                streakCount++
            } else {
                break
            }
        }
        currentStreak = {
            type: firstResult === 'W' ? 'win' : firstResult === 'L' ? 'loss' : 'draw',
            count: streakCount
        }
    }

    return {
        count: games.length,
        winStreak: maxWinStreak,
        lossStreak: maxLossStreak,
        currentStreak,
        recentResults: recentResults.slice(0, 20), // Last 20 for display
        bestStreak: maxWinStreak,
        streakHistory: streakHistory.slice(0, 10)
    }
}

/**
 * Parse opening name from URL or ECO code
 */
function parseOpeningName(opening) {
    if (!opening || opening === 'Unknown') {
        return 'Unknown Opening'
    }

    // Check if it's a URL (from Chess.com)
    if (opening.includes('chess.com/openings/')) {
        const match = opening.match(/\/openings\/([^?#]+)/)
        if (match) {
            return match[1]
                .split('-')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                .join(' ')
                .slice(0, 30)
                + (match[1].length > 30 ? '...' : '')
        }
    }

    if (/^[A-E]\d{2}$/.test(opening)) {
        return `ECO ${opening}`
    }

    return opening.length > 25 ? opening.slice(0, 25) + '...' : opening
}

/**
 * Analyze openings from games
 */
function analyzeOpenings(games, username) {
    if (!games || games.length === 0) {
        return { top: [], diversity: 0, asWhite: [], asBlack: [] }
    }

    const normalizedUsername = username.toLowerCase()
    const openingStats = {}
    const whiteOpenings = {}
    const blackOpenings = {}

    for (const game of games) {
        const rawOpening = game.eco || 'Unknown'
        const openingName = parseOpeningName(rawOpening)
        const isWhite = game.white?.username?.toLowerCase() === normalizedUsername
        const playerResult = isWhite ? game.white?.result : game.black?.result
        const isWin = playerResult === 'win'

        if (!openingStats[openingName]) {
            openingStats[openingName] = { name: openingName, games: 0, wins: 0 }
        }
        openingStats[openingName].games++
        if (isWin) openingStats[openingName].wins++

        // Track by color
        const colorOpenings = isWhite ? whiteOpenings : blackOpenings
        if (!colorOpenings[openingName]) {
            colorOpenings[openingName] = { name: openingName, games: 0, wins: 0 }
        }
        colorOpenings[openingName].games++
        if (isWin) colorOpenings[openingName].wins++
    }

    const processOpenings = (obj) => Object.values(obj)
        .map(o => ({
            ...o,
            winRate: o.games > 0 ? ((o.wins / o.games) * 100).toFixed(0) : 0
        }))
        .sort((a, b) => b.games - a.games)
        .slice(0, 5)

    const openingsArray = processOpenings(openingStats)

    const diversity = games.length > 0
        ? Math.min(100, Math.round((Object.keys(openingStats).length / games.length) * 100 * 2))
        : 0

    return {
        top: openingsArray,
        diversity,
        asWhite: processOpenings(whiteOpenings),
        asBlack: processOpenings(blackOpenings)
    }
}

/**
 * Calculate time control preferences
 */
function calculateTimeControlStats(stats) {
    const controls = ['rapid', 'blitz', 'bullet', 'daily']
    const data = []

    for (const tc of controls) {
        const key = `chess_${tc}`
        if (stats[key]?.record) {
            const record = stats[key].record
            const total = (record.win || 0) + (record.loss || 0) + (record.draw || 0)
            const wins = record.win || 0
            data.push({
                name: tc.charAt(0).toUpperCase() + tc.slice(1),
                games: total,
                wins,
                rating: stats[key].last?.rating || 0,
                winRate: total > 0 ? ((wins / total) * 100).toFixed(1) : 0
            })
        }
    }

    return data.sort((a, b) => b.games - a.games)
}

/**
 * Calculate Chaos & Comedy metrics (fun stats)
 */
function calculateChaosMetrics(games, username) {
    if (!games || games.length === 0) {
        return {
            comebackWins: 0,
            comebackRate: 0,
            flagWins: 0,
            flagRate: 0,
            quickLosses: 0,
            longGames: 0,
            averageGameLength: 0,
            shortestWin: null,
            longestGame: null,
            dramaIndex: 0
        }
    }

    const normalizedUsername = username.toLowerCase()
    let comebackWins = 0
    let flagWins = 0
    let quickLosses = 0
    let longGames = 0
    let totalMoves = 0
    let shortestWin = Infinity
    let longestGame = 0
    let gamesAnalyzed = 0

    for (const game of games) {
        const isWhite = game.white?.username?.toLowerCase() === normalizedUsername
        const playerData = isWhite ? game.white : game.black
        const opponentData = isWhite ? game.black : game.white
        const playerResult = playerData?.result

        // Analyze PGN for move count
        const pgn = game.pgn || ''
        const moveMatches = pgn.match(/\d+\./g)
        const moveCount = moveMatches ? moveMatches.length : 0

        if (moveCount > 0) {
            totalMoves += moveCount
            gamesAnalyzed++
            longestGame = Math.max(longestGame, moveCount)

            if (playerResult === 'win' && moveCount < shortestWin) {
                shortestWin = moveCount
            }
        }

        // Flag wins (opponent timeout)
        if (playerResult === 'win' && opponentData?.result === 'timeout') {
            flagWins++
        }

        // Quick losses (under 15 moves)
        if (['checkmated', 'resigned'].includes(playerResult) && moveCount < 15) {
            quickLosses++
        }

        // Long games (over 60 moves)
        if (moveCount > 60) {
            longGames++
        }
    }

    const totalGamesWithResults = games.filter(g => {
        const isWhite = g.white?.username?.toLowerCase() === normalizedUsername
        return (isWhite ? g.white : g.black)?.result === 'win'
    }).length

    return {
        comebackWins,
        comebackRate: games.length > 0 ? ((comebackWins / games.length) * 100).toFixed(1) : 0,
        flagWins,
        flagRate: totalGamesWithResults > 0 ? ((flagWins / totalGamesWithResults) * 100).toFixed(1) : 0,
        quickLosses,
        quickLossRate: games.length > 0 ? ((quickLosses / games.length) * 100).toFixed(1) : 0,
        longGames,
        longGameRate: games.length > 0 ? ((longGames / games.length) * 100).toFixed(1) : 0,
        averageGameLength: gamesAnalyzed > 0 ? Math.round(totalMoves / gamesAnalyzed) : 0,
        shortestWin: shortestWin === Infinity ? null : shortestWin,
        longestGame: longestGame || null,
        dramaIndex: Math.min(100, Math.round((quickLosses + longGames) / games.length * 100))
    }
}

/**
 * Analyze how games end
 */
function analyzeTerminations(games, username) {
    if (!games || games.length === 0) {
        return { byCheckmate: 0, byResignation: 0, byTimeout: 0, byDraw: 0 }
    }

    const normalizedUsername = username.toLowerCase()
    const terminations = {
        checkmate: { wins: 0, losses: 0 },
        resignation: { wins: 0, losses: 0 },
        timeout: { wins: 0, losses: 0 },
        draw: 0
    }

    for (const game of games) {
        const isWhite = game.white?.username?.toLowerCase() === normalizedUsername
        const playerResult = isWhite ? game.white?.result : game.black?.result
        const opponentResult = isWhite ? game.black?.result : game.white?.result

        if (playerResult === 'win') {
            if (opponentResult === 'checkmated') terminations.checkmate.wins++
            else if (opponentResult === 'resigned') terminations.resignation.wins++
            else if (opponentResult === 'timeout') terminations.timeout.wins++
        } else if (['checkmated', 'resigned', 'timeout'].includes(playerResult)) {
            if (playerResult === 'checkmated') terminations.checkmate.losses++
            else if (playerResult === 'resigned') terminations.resignation.losses++
            else if (playerResult === 'timeout') terminations.timeout.losses++
        } else {
            terminations.draw++
        }
    }

    return terminations
}

/**
 * Analyze opponent statistics
 */
function analyzeOpponents(games, username) {
    if (!games || games.length === 0) {
        return { upsets: 0, upsetRate: 0, avgOpponentRating: 0, ratingBands: [] }
    }

    const normalizedUsername = username.toLowerCase()
    let upsets = 0
    let totalOpponentRating = 0
    let ratedGames = 0
    const ratingBands = {
        '< 1000': { games: 0, wins: 0 },
        '1000-1200': { games: 0, wins: 0 },
        '1200-1400': { games: 0, wins: 0 },
        '1400-1600': { games: 0, wins: 0 },
        '1600-1800': { games: 0, wins: 0 },
        '1800-2000': { games: 0, wins: 0 },
        '2000+': { games: 0, wins: 0 }
    }

    for (const game of games) {
        const isWhite = game.white?.username?.toLowerCase() === normalizedUsername
        const playerData = isWhite ? game.white : game.black
        const opponentData = isWhite ? game.black : game.white
        const playerResult = playerData?.result
        const isWin = playerResult === 'win'

        const playerRating = playerData?.rating || 0
        const opponentRating = opponentData?.rating || 0

        if (opponentRating > 0) {
            totalOpponentRating += opponentRating
            ratedGames++

            // Count upsets (beating higher rated)
            if (isWin && opponentRating > playerRating + 100) {
                upsets++
            }

            // Rating band analysis
            let band
            if (opponentRating < 1000) band = '< 1000'
            else if (opponentRating < 1200) band = '1000-1200'
            else if (opponentRating < 1400) band = '1200-1400'
            else if (opponentRating < 1600) band = '1400-1600'
            else if (opponentRating < 1800) band = '1600-1800'
            else if (opponentRating < 2000) band = '1800-2000'
            else band = '2000+'

            ratingBands[band].games++
            if (isWin) ratingBands[band].wins++
        }
    }

    // Convert rating bands to array with win rates
    const ratingBandsArray = Object.entries(ratingBands)
        .filter(([_, data]) => data.games > 0)
        .map(([band, data]) => ({
            band,
            games: data.games,
            wins: data.wins,
            winRate: data.games > 0 ? ((data.wins / data.games) * 100).toFixed(0) : 0
        }))

    return {
        upsets,
        upsetRate: ratedGames > 0 ? ((upsets / ratedGames) * 100).toFixed(1) : 0,
        avgOpponentRating: ratedGames > 0 ? Math.round(totalOpponentRating / ratedGames) : 0,
        ratingBands: ratingBandsArray
    }
}

/**
 * Calculate fun personality metrics
 */
function calculatePersonality(stats, games, username) {
    const results = calculateGameResults(stats)
    const recentGames = analyzeRecentGames(games, username)
    const colorStats = analyzeColorPerformance(games, username)
    const chaosMetrics = calculateChaosMetrics(games, username)

    // Determine primary time control
    const timeControls = calculateTimeControlStats(stats)
    const primaryTC = timeControls.length > 0 ? timeControls[0].name : 'Casual'
    const bulletGames = timeControls.find(tc => tc.name === 'Bullet')?.games || 0
    const totalGamesPlayed = timeControls.reduce((sum, tc) => sum + tc.games, 0)

    // Calculate personality type based on multiple factors
    const winRate = parseFloat(results.winRate)
    const bulletRatio = totalGamesPlayed > 0 ? bulletGames / totalGamesPlayed : 0

    let type = 'The Strategist'
    let emoji = '🧠'
    let description = 'You approach chess with careful calculation and planning.'
    let badges = []

    // Determine archetype
    if (bulletRatio > 0.5) {
        type = 'Bullet Goblin'
        emoji = '⚡'
        description = 'Speed is your weapon. You thrive in chaos and time pressure!'
        badges.push('Speed Demon')
    } else if (primaryTC === 'Blitz') {
        type = 'Quick Thinker'
        emoji = '🔥'
        description = 'Fast and furious! You balance speed with accuracy.'
        badges.push('Blitz Master')
    } else if (winRate > 65) {
        type = 'Dominant Force'
        emoji = '👑'
        description = 'Your win rate speaks for itself. A true chess warrior!'
        badges.push('Elite Player')
    } else if (recentGames.currentStreak.type === 'win' && recentGames.currentStreak.count >= 5) {
        type = 'On Fire!'
        emoji = '🔥'
        description = 'You\'re on an incredible hot streak. Keep the momentum!'
        badges.push('Hot Streak')
    } else if (parseFloat(results.drawRate) > 20) {
        type = 'Solid Rock'
        emoji = '🪨'
        description = 'Hard to beat! You know how to hold your ground.'
        badges.push('Fortress')
    } else if (primaryTC === 'Daily') {
        type = 'Correspondence Master'
        emoji = '📬'
        description = 'Patience is your virtue. You excel in deep calculation.'
        badges.push('Deep Thinker')
    } else if (chaosMetrics.longGameRate > 20) {
        type = 'Endgame Specialist'
        emoji = '♔'
        description = 'You love grinding out long games. The endgame is your playground.'
        badges.push('Grinder')
    } else if (colorStats.preferredColor === 'White' && parseFloat(colorStats.white.winRate) > 55) {
        type = 'First Move Attacker'
        emoji = '⚔️'
        description = 'You seize the initiative with White. Attack is your defense!'
        badges.push('Initiative Taker')
    } else if (colorStats.preferredColor === 'Black' && parseFloat(colorStats.black.winRate) > 55) {
        type = 'Counter-Puncher'
        emoji = '🥊'
        description = 'You excel with Black. Let them come, then strike!'
        badges.push('Defense Master')
    }

    // Add more badges based on stats
    if (recentGames.bestStreak >= 10) badges.push('Streak King')
    if (winRate > 55) badges.push('Consistent Winner')
    if (chaosMetrics.flagRate > 20) badges.push('Flag Hunter')
    if (results.total > 1000) badges.push('Veteran')
    if (results.total > 5000) badges.push('Chess Addict')

    // Calculate traits for radar chart
    const traits = [
        { name: 'Aggression', value: Math.min(100, Math.round(chaosMetrics.flagRate * 2 + bulletRatio * 30)) },
        { name: 'Consistency', value: Math.min(100, Math.round(winRate * 1.5)) },
        { name: 'Endurance', value: Math.min(100, Math.round(chaosMetrics.longGameRate * 3 + 40)) },
        { name: 'Speed', value: Math.min(100, Math.round(bulletRatio * 100 + 20)) },
        { name: 'Clutch', value: Math.min(100, Math.round(recentGames.currentStreak.count * 10 + 40)) }
    ]

    return {
        type,
        emoji,
        description,
        badges: badges.slice(0, 4), // Max 4 badges
        traits,
        primaryTimeControl: primaryTC,
        favoriteColor: colorStats.preferredColor
    }
}

/**
 * Calculate activity patterns for heatmap
 */
function calculateActivity(games) {
    if (!games || games.length === 0) {
        return {
            gamesPerDay: 0,
            mostActiveDay: 'Unknown',
            dayDistribution: {},
            hourDistribution: {},
            weeklyData: [],
            monthlyData: []
        }
    }

    const dayCount = {}
    const hourCount = {}
    const dateCount = {}
    const monthCount = {}
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

    for (const game of games) {
        if (game.end_time) {
            const date = new Date(game.end_time * 1000)
            const day = days[date.getDay()]
            const hour = date.getHours()
            const dateStr = date.toISOString().split('T')[0]
            const monthStr = dateStr.slice(0, 7)

            dayCount[day] = (dayCount[day] || 0) + 1
            hourCount[hour] = (hourCount[hour] || 0) + 1
            dateCount[dateStr] = (dateCount[dateStr] || 0) + 1
            monthCount[monthStr] = (monthCount[monthStr] || 0) + 1
        }
    }

    const mostActiveDay = Object.entries(dayCount)
        .sort((a, b) => b[1] - a[1])[0]?.[0] || 'Unknown'

    const peakHour = Object.entries(hourCount)
        .sort((a, b) => b[1] - a[1])[0]?.[0] || 12

    // Format for weekly heatmap (last 12 weeks)
    const today = new Date()
    const weeklyData = []
    for (let i = 83; i >= 0; i--) { // 12 weeks * 7 days = 84 days
        const d = new Date(today)
        d.setDate(d.getDate() - i)
        const dateStr = d.toISOString().split('T')[0]
        weeklyData.push({
            date: dateStr,
            count: dateCount[dateStr] || 0,
            day: d.getDay()
        })
    }

    // Monthly activity
    const monthlyData = Object.entries(monthCount)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-6)
        .map(([month, count]) => ({
            month: new Date(month + '-01').toLocaleDateString('en', { month: 'short' }),
            games: count
        }))

    // Hourly distribution for chart
    const hourlyData = Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        label: `${i}:00`,
        games: hourCount[i] || 0
    }))

    // Calculate daily average
    const uniqueDays = Object.keys(dateCount).length
    const gamesPerDay = uniqueDays > 0 ? (games.length / uniqueDays).toFixed(1) : 0

    return {
        gamesPerDay,
        mostActiveDay,
        peakHour: parseInt(peakHour),
        dayDistribution: dayCount,
        hourDistribution: hourCount,
        weeklyData,
        monthlyData,
        hourlyData,
        totalDaysPlayed: uniqueDays
    }
}

/**
 * Calculate achievements/badges
 */
function calculateAchievements(stats, games, username) {
    const achievements = []
    const results = calculateGameResults(stats)
    const recentGames = analyzeRecentGames(games, username)
    const chaosMetrics = calculateChaosMetrics(games, username)

    // Games milestones
    if (results.total >= 100) achievements.push({ icon: '🎮', name: 'Centurion', desc: '100+ games played' })
    if (results.total >= 500) achievements.push({ icon: '🎯', name: 'Dedicated', desc: '500+ games played' })
    if (results.total >= 1000) achievements.push({ icon: '🏆', name: 'Veteran', desc: '1000+ games played' })
    if (results.total >= 5000) achievements.push({ icon: '👑', name: 'Chess Addict', desc: '5000+ games played' })

    // Win rate achievements
    if (parseFloat(results.winRate) >= 50) achievements.push({ icon: '⚖️', name: 'Balanced', desc: '50%+ win rate' })
    if (parseFloat(results.winRate) >= 60) achievements.push({ icon: '💪', name: 'Strong', desc: '60%+ win rate' })
    if (parseFloat(results.winRate) >= 70) achievements.push({ icon: '🔥', name: 'Dominant', desc: '70%+ win rate' })

    // Streak achievements
    if (recentGames.bestStreak >= 5) achievements.push({ icon: '🔥', name: 'Hot Streak', desc: '5+ win streak' })
    if (recentGames.bestStreak >= 10) achievements.push({ icon: '⚡', name: 'Unstoppable', desc: '10+ win streak' })

    // Fun achievements
    if (chaosMetrics.shortestWin && chaosMetrics.shortestWin <= 10) {
        achievements.push({ icon: '💨', name: 'Speed Demon', desc: 'Won in 10 moves or less' })
    }
    if (chaosMetrics.longestGame && chaosMetrics.longestGame >= 100) {
        achievements.push({ icon: '🐢', name: 'Marathon Runner', desc: '100+ move game' })
    }
    if (parseFloat(chaosMetrics.flagRate) >= 25) {
        achievements.push({ icon: '⏰', name: 'Flag Hunter', desc: '25%+ wins on time' })
    }

    return achievements.slice(0, 8) // Max 8 achievements
}

/**
 * Calculate summary stats
 */
function calculateSummary(stats, games) {
    const results = calculateGameResults(stats)

    let bestRating = 0
    let bestTimeControl = ''

    const timeControls = ['chess_rapid', 'chess_blitz', 'chess_bullet', 'chess_daily']

    for (const tc of timeControls) {
        if (stats[tc]?.best?.rating > bestRating) {
            bestRating = stats[tc].best.rating
            bestTimeControl = tc.replace('chess_', '')
        }
    }

    return {
        totalGames: results.total,
        winRate: results.winRate,
        bestRating,
        bestTimeControl,
        recentGamesCount: games?.length || 0
    }
}

// ============================================
// V3 FEATURES: PGN Analysis & Advanced Stats
// ============================================

/**
 * Analyze PGN patterns - castling, early queen moves, etc.
 */
function analyzePGNPatterns(games, username) {
    if (!games || games.length === 0) {
        return {
            castling: {
                kingsideRate: 0, queensideRate: 0, noCastleRate: 0,
                total: 0, kingside: 0, queenside: 0, noCastle: 0
            },
            queenMoves: {
                earlyQueenGames: 0, earlyQueenRate: 0,
                avgFirstQueenMove: 0, queenAddictionIndex: 0
            }
        }
    }

    const normalizedUsername = username.toLowerCase()
    let kingsideCastle = 0
    let queensideCastle = 0
    let noCastle = 0
    let earlyQueenGames = 0
    let totalQueenFirstMove = 0
    let gamesWithQueen = 0

    for (const game of games) {
        const pgn = game.pgn || ''
        const isWhite = game.white?.username?.toLowerCase() === normalizedUsername

        // Parse moves - simple extraction
        const moves = extractPlayerMoves(pgn, isWhite)

        // Castling analysis
        const hasCastledKingside = moves.some(m => m === 'O-O')
        const hasCastledQueenside = moves.some(m => m === 'O-O-O')

        if (hasCastledKingside) kingsideCastle++
        else if (hasCastledQueenside) queensideCastle++
        else noCastle++

        // Queen move analysis - look for Q in first 5 moves
        const firstQueenMoveIndex = moves.findIndex((m, i) => i < 10 && m.startsWith('Q'))
        if (firstQueenMoveIndex !== -1 && firstQueenMoveIndex < 5) {
            earlyQueenGames++
        }

        // Track first queen move for average
        const anyQueenMoveIndex = moves.findIndex(m => m.startsWith('Q'))
        if (anyQueenMoveIndex !== -1) {
            totalQueenFirstMove += anyQueenMoveIndex + 1 // Convert to move number
            gamesWithQueen++
        }
    }

    const totalGames = games.length

    return {
        castling: {
            kingside: kingsideCastle,
            queenside: queensideCastle,
            noCastle: noCastle,
            total: totalGames,
            kingsideRate: totalGames > 0 ? ((kingsideCastle / totalGames) * 100).toFixed(1) : 0,
            queensideRate: totalGames > 0 ? ((queensideCastle / totalGames) * 100).toFixed(1) : 0,
            noCastleRate: totalGames > 0 ? ((noCastle / totalGames) * 100).toFixed(1) : 0
        },
        queenMoves: {
            earlyQueenGames,
            earlyQueenRate: totalGames > 0 ? ((earlyQueenGames / totalGames) * 100).toFixed(1) : 0,
            avgFirstQueenMove: gamesWithQueen > 0 ? Math.round(totalQueenFirstMove / gamesWithQueen) : 0,
            // Queen Addiction Index: 0-100, higher means moving queen earlier more often
            queenAddictionIndex: Math.min(100, Math.round(
                (earlyQueenGames / Math.max(1, totalGames)) * 100 *
                (1 + (5 - (totalQueenFirstMove / Math.max(1, gamesWithQueen))) / 5)
            ))
        }
    }
}

/**
 * Extract player's moves from PGN
 */
function extractPlayerMoves(pgn, isWhite) {
    if (!pgn) return []

    // Remove comments and variations
    const cleanPgn = pgn
        .replace(/\{[^}]*\}/g, '') // Remove comments
        .replace(/\([^)]*\)/g, '') // Remove variations

    // Match moves - format: "1. e4 e5 2. Nf3 Nc6" etc.
    const movePattern = /\d+\.\s*(\S+)(?:\s+(\S+))?/g
    const moves = []
    let match

    while ((match = movePattern.exec(cleanPgn)) !== null) {
        const whiteMove = match[1]
        const blackMove = match[2]

        if (isWhite && whiteMove && !whiteMove.includes('-')) {
            moves.push(whiteMove.replace(/[+#!?]/g, ''))
        }
        if (!isWhite && blackMove && !blackMove.includes('-') && blackMove !== '1-0' && blackMove !== '0-1') {
            moves.push(blackMove.replace(/[+#!?]/g, ''))
        }
    }

    return moves.slice(0, 20) // Analyze first 20 moves
}

/**
 * Find most common opponents
 */
function findMostCommonOpponents(games, username) {
    if (!games || games.length === 0) {
        return []
    }

    const normalizedUsername = username.toLowerCase()
    const opponentStats = {}

    for (const game of games) {
        const isWhite = game.white?.username?.toLowerCase() === normalizedUsername
        const opponentData = isWhite ? game.black : game.white
        const opponentName = opponentData?.username || 'Unknown'
        const opponentRating = opponentData?.rating || 0
        const playerResult = isWhite ? game.white?.result : game.black?.result
        const isWin = playerResult === 'win'

        if (opponentName === 'Unknown') continue

        if (!opponentStats[opponentName]) {
            opponentStats[opponentName] = {
                name: opponentName,
                games: 0,
                wins: 0,
                lastRating: opponentRating
            }
        }

        opponentStats[opponentName].games++
        if (isWin) opponentStats[opponentName].wins++
        opponentStats[opponentName].lastRating = opponentRating
    }

    // Convert to array, calculate win rate, and sort
    return Object.values(opponentStats)
        .map(opp => ({
            ...opp,
            winRate: opp.games > 0 ? ((opp.wins / opp.games) * 100).toFixed(0) : 0,
            record: `${opp.wins}-${opp.games - opp.wins}`
        }))
        .sort((a, b) => b.games - a.games)
        .slice(0, 10) // Top 10 opponents
}
