import { motion } from 'framer-motion'
import { useRef } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, LineChart, Line } from 'recharts'
import html2canvas from 'html2canvas'
import { parseCountry, formatDate } from '../services/chessApi'

const COLORS = {
    wins: '#22c55e',
    draws: '#fbbf24',
    losses: '#ef4444',
    white: '#f8fafc',
    black: '#1e293b',
    purple: '#8b5cf6',
    blue: '#3b82f6'
}

function Dashboard({ playerData, stats, onBack }) {
    const { profile } = playerData
    const shareCardRef = useRef(null)

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.08 }
        }
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
    }

    // Prepare chart data
    const winLossData = [
        { name: 'Wins', value: stats.results.wins, color: COLORS.wins },
        { name: 'Draws', value: stats.results.draws, color: COLORS.draws },
        { name: 'Losses', value: stats.results.losses, color: COLORS.losses }
    ]

    // Share functions
    const handleDownloadImage = async () => {
        if (!shareCardRef.current) return
        try {
            const canvas = await html2canvas(shareCardRef.current, {
                backgroundColor: '#667eea',
                scale: 2
            })
            const link = document.createElement('a')
            link.download = `chess-stats-${profile.username}.png`
            link.href = canvas.toDataURL('image/png')
            link.click()
        } catch (error) {
            console.error('Failed to generate image:', error)
        }
    }

    const handleShareTwitter = () => {
        const text = `Check out my Chess.com stats! 🏆\n\n♟️ ${stats.results.total.toLocaleString()} games played\n✨ ${stats.results.winRate}% win rate\n👑 Best rating: ${stats.summary.bestRating}\n\nGenerate yours at:`
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(window.location.href)}`, '_blank')
    }

    const handleShareWhatsApp = () => {
        const text = `Check out my Chess.com stats! ♟️\n\n🏆 ${stats.results.total.toLocaleString()} games\n✨ ${stats.results.winRate}% wins\n👑 Best: ${stats.summary.bestRating}\n\nGenerate yours: ${window.location.href}`
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
    }

    return (
        <div className="dashboard-container">
            <motion.div
                className="dashboard-card"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Header */}
                <motion.header className="dashboard-header" variants={itemVariants}>
                    <button className="back-btn" onClick={onBack}>← Back</button>
                    <div className="logo">
                        <span role="img" aria-label="crown">👑</span>
                        CHESS STATS
                    </div>
                    <div style={{ width: 80 }}></div>
                </motion.header>

                {/* Player Profile */}
                <motion.div className="player-profile" variants={itemVariants}>
                    <img
                        src={profile.avatar || `https://www.chess.com/bundles/web/images/user-image.007dad08.svg`}
                        alt={profile.username}
                        className="player-avatar"
                    />
                    <div className="player-info">
                        <h1 className="player-name">{profile.username}</h1>
                        <div className="player-details">
                            {profile.country && (
                                <span className="player-detail">🌍 {parseCountry(profile.country)}</span>
                            )}
                            {profile.joined && (
                                <span className="player-detail">📅 Joined {formatDate(profile.joined)}</span>
                            )}
                            {profile.followers && (
                                <span className="player-detail">👥 {profile.followers.toLocaleString()} followers</span>
                            )}
                        </div>
                    </div>
                    {/* Personality Badge */}
                    <div style={{
                        background: 'rgba(255,255,255,0.2)',
                        borderRadius: '16px',
                        padding: '12px 20px',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '32px' }}>{stats.personality.emoji}</div>
                        <div style={{ color: 'white', fontWeight: 600, fontSize: '14px' }}>{stats.personality.type}</div>
                    </div>
                </motion.div>

                {/* Rating Cards */}
                <motion.div className="rating-cards" variants={itemVariants}>
                    {Object.entries(stats.ratings).map(([type, data]) => (
                        <motion.div key={type} className="rating-card" whileHover={{ scale: 1.03 }}>
                            <div className="rating-type">{type}</div>
                            <div className="rating-value">{data.current.toLocaleString()}</div>
                            <div className="rating-record">Best: <span>{data.best}</span></div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Main Stats Grid */}
                <motion.div className="stats-grid" variants={itemVariants}>
                    <StatCard icon="🎮" title="Total Games" value={stats.results.total.toLocaleString()} label="games played" />
                    <StatCard icon="🏆" title="Win Rate" value={`${stats.results.winRate}%`} label={`${stats.results.wins}W / ${stats.results.draws}D / ${stats.results.losses}L`} />
                    <StatCard
                        icon={stats.recentGames.currentStreak.type === 'win' ? '🔥' : stats.recentGames.currentStreak.type === 'loss' ? '❄️' : '➖'}
                        title="Current Streak"
                        value={stats.recentGames.currentStreak.count}
                        label={`${stats.recentGames.currentStreak.type} streak`}
                    />
                    <StatCard icon="⭐" title="Best Rating" value={stats.summary.bestRating} label={`in ${stats.summary.bestTimeControl}`} />
                </motion.div>

                {/* Color Performance Section */}
                <motion.div className="chart-container" variants={itemVariants}>
                    <h3 className="chart-title">♔ Performance by Color</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <ColorStatCard
                            color="White"
                            emoji="⚪"
                            stats={stats.colorStats.white}
                            bgColor="#f8fafc"
                            textColor="#1e293b"
                        />
                        <ColorStatCard
                            color="Black"
                            emoji="⚫"
                            stats={stats.colorStats.black}
                            bgColor="#1e293b"
                            textColor="#f8fafc"
                        />
                    </div>
                    <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '14px', color: '#6b7280' }}>
                        Preferred Color: <strong style={{ color: stats.colorStats.preferredColor === 'White' ? '#1e293b' : stats.colorStats.preferredColor === 'Black' ? '#1e293b' : '#8b5cf6' }}>
                            {stats.colorStats.preferredColor}
                        </strong>
                    </div>
                </motion.div>

                {/* Charts Row */}
                <motion.div className="stats-grid" variants={itemVariants}>
                    {/* Win/Loss Pie Chart */}
                    <div className="chart-container">
                        <h3 className="chart-title">📊 Game Results</h3>
                        <div className="donut-container">
                            <ResponsiveContainer width={150} height={150}>
                                <PieChart>
                                    <Pie data={winLossData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value" animationDuration={1000}>
                                        {winLossData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="donut-legend">
                                {winLossData.map((item, index) => (
                                    <div key={index} className="legend-item">
                                        <div className="legend-color" style={{ background: item.color }}></div>
                                        <span>{item.name}: {item.value.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Time Control Chart */}
                    <div className="chart-container">
                        <h3 className="chart-title">⏰ Games by Time Control</h3>
                        <ResponsiveContainer width="100%" height={180}>
                            <BarChart data={stats.timeControls}>
                                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                <YAxis tick={{ fontSize: 12 }} />
                                <Tooltip />
                                <Bar dataKey="games" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Chaos & Fun Metrics */}
                <motion.div className="chart-container" variants={itemVariants} style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' }}>
                    <h3 className="chart-title" style={{ color: '#92400e' }}>🤡 Chaos & Comedy Stats</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px' }}>
                        <ChaosStatBadge icon="⏰" label="Flag Wins" value={stats.chaosMetrics.flagWins} subtext={`${stats.chaosMetrics.flagRate}% of wins`} />
                        <ChaosStatBadge icon="💨" label="Quick Losses" value={stats.chaosMetrics.quickLosses} subtext="under 15 moves" />
                        <ChaosStatBadge icon="🐢" label="Long Games" value={stats.chaosMetrics.longGames} subtext="60+ moves" />
                        <ChaosStatBadge icon="📏" label="Avg Game" value={stats.chaosMetrics.averageGameLength} subtext="moves" />
                        {stats.chaosMetrics.shortestWin && (
                            <ChaosStatBadge icon="⚡" label="Fastest Win" value={stats.chaosMetrics.shortestWin} subtext="moves" />
                        )}
                        {stats.chaosMetrics.longestGame && (
                            <ChaosStatBadge icon="🏔️" label="Longest Game" value={stats.chaosMetrics.longestGame} subtext="moves" />
                        )}
                    </div>
                </motion.div>

                {/* Opening Stats */}
                {stats.openings.top.length > 0 && (
                    <motion.div className="chart-container" variants={itemVariants}>
                        <h3 className="chart-title">♟️ Top Openings</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {stats.openings.top.map((opening, index) => (
                                <OpeningBar key={index} opening={opening} index={index} />
                            ))}
                        </div>
                        <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center' }}>
                            <span style={{ fontSize: '14px', color: '#6b7280' }}>Opening Diversity:</span>
                            <div style={{
                                background: '#e5e7eb',
                                borderRadius: '20px',
                                height: '8px',
                                width: '100px',
                                overflow: 'hidden'
                            }}>
                                <motion.div
                                    style={{ background: '#8b5cf6', height: '100%', borderRadius: '20px' }}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${stats.openings.diversity}%` }}
                                    transition={{ duration: 1 }}
                                />
                            </div>
                            <span style={{ fontSize: '14px', fontWeight: 600 }}>{stats.openings.diversity}%</span>
                        </div>
                    </motion.div>
                )}

                {/* Opponent Analysis */}
                {stats.opponents.ratingBands.length > 0 && (
                    <motion.div className="chart-container" variants={itemVariants}>
                        <h3 className="chart-title">🎯 Performance vs Rating Bands</h3>
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={stats.opponents.ratingBands} layout="vertical">
                                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                                <YAxis dataKey="band" type="category" width={80} tick={{ fontSize: 11 }} />
                                <Tooltip formatter={(value) => `${value}%`} />
                                <Bar dataKey="winRate" fill="#22c55e" radius={[0, 8, 8, 0]} name="Win Rate" />
                            </BarChart>
                        </ResponsiveContainer>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '12px', fontSize: '14px' }}>
                            <span>🏆 Upsets: <strong>{stats.opponents.upsets}</strong> ({stats.opponents.upsetRate}%)</span>
                            <span>📊 Avg Opponent: <strong>{stats.opponents.avgOpponentRating}</strong></span>
                        </div>
                    </motion.div>
                )}

                {/* Activity Heatmap */}
                <motion.div className="chart-container" variants={itemVariants}>
                    <h3 className="chart-title">📅 Activity Heatmap</h3>
                    <ActivityHeatmap data={stats.activity.weeklyData} />
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '16px', fontSize: '14px', color: '#6b7280' }}>
                        <span>📊 {stats.activity.gamesPerDay} games/day avg</span>
                        <span>🗓️ Most active: <strong>{stats.activity.mostActiveDay}</strong></span>
                        <span>⏰ Peak hour: <strong>{stats.activity.peakHour}:00</strong></span>
                    </div>
                </motion.div>

                {/* Personality Radar */}
                <motion.div className="chart-container" variants={itemVariants}>
                    <h3 className="chart-title">🧠 Play Style Analysis</h3>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '40px', flexWrap: 'wrap' }}>
                        <ResponsiveContainer width={250} height={220}>
                            <RadarChart data={stats.personality.traits}>
                                <PolarGrid stroke="#e5e7eb" />
                                <PolarAngleAxis dataKey="name" tick={{ fontSize: 11 }} />
                                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                                <Radar name="Style" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.5} />
                            </RadarChart>
                        </ResponsiveContainer>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '48px', marginBottom: '8px' }}>{stats.personality.emoji}</div>
                            <div style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'Fredoka', marginBottom: '8px' }}>{stats.personality.type}</div>
                            <p style={{ fontSize: '14px', color: '#6b7280', maxWidth: '250px' }}>{stats.personality.description}</p>
                        </div>
                    </div>
                </motion.div>

                {/* Achievements */}
                {stats.achievements.length > 0 && (
                    <motion.div className="chart-container" variants={itemVariants} style={{ background: 'linear-gradient(135deg, #ddd6fe 0%, #c4b5fd 100%)' }}>
                        <h3 className="chart-title" style={{ color: '#5b21b6' }}>🏅 Achievements Unlocked</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
                            {stats.achievements.map((achievement, index) => (
                                <motion.div
                                    key={index}
                                    style={{
                                        background: 'white',
                                        borderRadius: '12px',
                                        padding: '12px 16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                                    }}
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <span style={{ fontSize: '24px' }}>{achievement.icon}</span>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '14px' }}>{achievement.name}</div>
                                        <div style={{ fontSize: '11px', color: '#6b7280' }}>{achievement.desc}</div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* V3: Castling Analysis */}
                {stats.castling && stats.castling.total > 0 && (
                    <motion.div className="chart-container" variants={itemVariants}>
                        <h3 className="chart-title">🏰 Castling Habits</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', textAlign: 'center' }}>
                            <CastlingCard
                                label="Kingside (O-O)"
                                value={stats.castling.kingside}
                                rate={stats.castling.kingsideRate}
                                icon="➡️"
                                color="#22c55e"
                            />
                            <CastlingCard
                                label="Queenside (O-O-O)"
                                value={stats.castling.queenside}
                                rate={stats.castling.queensideRate}
                                icon="⬅️"
                                color="#3b82f6"
                            />
                            <CastlingCard
                                label="No Castle"
                                value={stats.castling.noCastle}
                                rate={stats.castling.noCastleRate}
                                icon="🚫"
                                color="#ef4444"
                            />
                        </div>
                    </motion.div>
                )}

                {/* V3: Queen Addiction Index */}
                {stats.queenMoves && (
                    <motion.div className="chart-container" variants={itemVariants} style={{ background: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)' }}>
                        <h3 className="chart-title" style={{ color: '#be185d' }}>👑 Queen Addiction Index</h3>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '40px', flexWrap: 'wrap' }}>
                            <div style={{ textAlign: 'center' }}>
                                <motion.div
                                    style={{
                                        fontSize: '64px',
                                        fontWeight: 700,
                                        fontFamily: 'Fredoka',
                                        color: stats.queenMoves.queenAddictionIndex > 50 ? '#be185d' : '#6b7280'
                                    }}
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                >
                                    {stats.queenMoves.queenAddictionIndex}
                                </motion.div>
                                <div style={{ fontSize: '14px', color: '#be185d', fontWeight: 600 }}>
                                    {stats.queenMoves.queenAddictionIndex > 70 ? '👑 Queen Obsessed!' :
                                        stats.queenMoves.queenAddictionIndex > 40 ? '⚔️ Aggressive' : '🧠 Patient'}
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ background: 'white', borderRadius: '12px', padding: '12px 20px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#be185d' }}>{stats.queenMoves.earlyQueenRate}%</div>
                                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Early Queen Games</div>
                                </div>
                                <div style={{ background: 'white', borderRadius: '12px', padding: '12px 20px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#be185d' }}>Move {stats.queenMoves.avgFirstQueenMove}</div>
                                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Avg First Queen Move</div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* V3: Most Common Opponents */}
                {stats.mostCommonOpponents && stats.mostCommonOpponents.length > 0 && (
                    <motion.div className="chart-container" variants={itemVariants}>
                        <h3 className="chart-title">⚔️ Your Rivals (Most Played)</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {stats.mostCommonOpponents.slice(0, 5).map((opp, index) => (
                                <motion.div
                                    key={index}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '30px 1fr 80px 80px 60px',
                                        alignItems: 'center',
                                        gap: '12px',
                                        padding: '12px 16px',
                                        background: index === 0 ? '#fef3c7' : '#f9fafb',
                                        borderRadius: '10px',
                                        border: index === 0 ? '2px solid #fbbf24' : 'none'
                                    }}
                                    initial={{ x: -50, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <span style={{ fontWeight: 700, color: index === 0 ? '#b45309' : '#6b7280' }}>
                                        #{index + 1}
                                    </span>
                                    <span style={{ fontWeight: 600, color: '#1f2937' }}>{opp.name}</span>
                                    <span style={{ fontSize: '13px', color: '#6b7280' }}>{opp.lastRating} ELO</span>
                                    <span style={{
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        color: parseInt(opp.winRate) >= 50 ? '#22c55e' : '#ef4444'
                                    }}>
                                        {opp.winRate}% WR
                                    </span>
                                    <span style={{ fontSize: '12px', color: '#9ca3af' }}>{opp.record}</span>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* Recent Results */}
                {stats.recentGames.recentResults.length > 0 && (
                    <motion.div className="chart-container" variants={itemVariants}>
                        <h3 className="chart-title">📈 Recent Form (Last 20 Games)</h3>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                            {stats.recentGames.recentResults.map((result, index) => (
                                <motion.div
                                    key={index}
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '6px',
                                        background: result === 'W' ? COLORS.wins : result === 'L' ? COLORS.losses : COLORS.draws,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: 700,
                                        fontSize: '12px'
                                    }}
                                    initial={{ scale: 0, rotate: -180 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{ delay: index * 0.03 }}
                                >
                                    {result}
                                </motion.div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '16px', fontSize: '14px' }}>
                            <span>🔥 Best Streak: <strong>{stats.recentGames.bestStreak}</strong></span>
                            <span>❄️ Worst Streak: <strong>{stats.recentGames.lossStreak}</strong></span>
                        </div>
                    </motion.div>
                )}

                {/* Share Section */}
                <motion.div className="share-section" variants={itemVariants}>
                    <h3 className="share-title">Share Your Stats! 🚀</h3>
                    <div className="share-buttons">
                        <ShareButton icon="𝕏" label="Twitter" onClick={handleShareTwitter} color="#1da1f2" />
                        <ShareButton icon="📘" label="Facebook" onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank')} color="#1877f2" />
                        <ShareButton icon="💬" label="WhatsApp" onClick={handleShareWhatsApp} color="#25d366" />
                        <ShareButton icon="📥" label="Download" onClick={handleDownloadImage} color="#22c55e" />
                    </div>
                </motion.div>

                {/* Hidden Share Card */}
                <ShareCard ref={shareCardRef} profile={profile} stats={stats} />
            </motion.div>
        </div>
    )
}

// Sub-components

function StatCard({ icon, title, value, label }) {
    return (
        <motion.div className="stat-card" whileHover={{ scale: 1.02 }}>
            <div className="stat-card-header">
                <span className="stat-card-title">{title}</span>
                <div className="stat-card-icon">{icon}</div>
            </div>
            <div className="stat-value">{value}</div>
            <div className="stat-label">{label}</div>
        </motion.div>
    )
}

function ColorStatCard({ color, emoji, stats, bgColor, textColor }) {
    return (
        <motion.div
            style={{
                background: bgColor,
                borderRadius: '16px',
                padding: '20px',
                border: '3px solid #1f2937',
                textAlign: 'center'
            }}
            whileHover={{ scale: 1.02 }}
        >
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>{emoji}</div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: textColor, marginBottom: '8px' }}>{color}</div>
            <div style={{ fontSize: '28px', fontWeight: 700, color: textColor }}>{stats.winRate}%</div>
            <div style={{ fontSize: '12px', color: textColor, opacity: 0.8 }}>
                {stats.wins}W / {stats.draws}D / {stats.losses}L
            </div>
            <div style={{ fontSize: '12px', color: textColor, opacity: 0.6, marginTop: '4px' }}>
                {stats.games} games
            </div>
        </motion.div>
    )
}

function ChaosStatBadge({ icon, label, value, subtext }) {
    return (
        <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '16px',
            textAlign: 'center',
            border: '2px solid #fbbf24'
        }}>
            <div style={{ fontSize: '24px', marginBottom: '4px' }}>{icon}</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#92400e' }}>{value}</div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#78350f' }}>{label}</div>
            <div style={{ fontSize: '10px', color: '#a16207' }}>{subtext}</div>
        </div>
    )
}

function OpeningBar({ opening, index }) {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr 80px', alignItems: 'center', gap: '16px' }}>
            <span
                style={{
                    fontWeight: 600,
                    fontSize: '13px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    color: '#374151'
                }}
                title={opening.name}
            >
                {opening.name}
            </span>
            <div style={{ background: '#e5e7eb', borderRadius: '8px', height: '28px', overflow: 'hidden', position: 'relative' }}>
                <motion.div
                    style={{
                        height: '100%',
                        background: `linear-gradient(90deg, #22c55e 0%, #22c55e ${opening.winRate}%, #ef4444 ${opening.winRate}%, #ef4444 100%)`,
                        borderRadius: '8px'
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                />
                <span style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: 'white',
                    textShadow: '0 1px 2px rgba(0,0,0,0.3)'
                }}>
                    {opening.winRate}% W
                </span>
            </div>
            <span style={{ fontSize: '13px', color: '#6b7280', textAlign: 'right', fontWeight: 500 }}>
                {opening.games} games
            </span>
        </div>
    )
}

function ActivityHeatmap({ data }) {
    const weeks = []
    for (let i = 0; i < data.length; i += 7) {
        weeks.push(data.slice(i, i + 7))
    }

    const getColor = (count) => {
        if (count === 0) return '#ebedf0'
        if (count <= 2) return '#9be9a8'
        if (count <= 5) return '#40c463'
        if (count <= 10) return '#30a14e'
        return '#216e39'
    }

    return (
        <div style={{ display: 'flex', gap: '3px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {weeks.map((week, weekIndex) => (
                <div key={weekIndex} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    {week.map((day, dayIndex) => (
                        <motion.div
                            key={dayIndex}
                            style={{
                                width: '12px',
                                height: '12px',
                                borderRadius: '2px',
                                background: getColor(day.count)
                            }}
                            title={`${day.date}: ${day.count} games`}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: (weekIndex * 7 + dayIndex) * 0.005 }}
                        />
                    ))}
                </div>
            ))}
        </div>
    )
}

function ShareButton({ icon, label, onClick, color }) {
    return (
        <motion.button
            className="share-btn"
            style={{ background: color, color: 'white' }}
            onClick={onClick}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
        >
            {icon} {label}
        </motion.button>
    )
}

function CastlingCard({ label, value, rate, icon, color }) {
    return (
        <motion.div
            style={{
                background: 'white',
                borderRadius: '16px',
                padding: '20px',
                border: `3px solid ${color}`,
            }}
            whileHover={{ scale: 1.02 }}
        >
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>{icon}</div>
            <div style={{ fontSize: '28px', fontWeight: 700, color }}>{value}</div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#6b7280' }}>{rate}%</div>
            <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>{label}</div>
        </motion.div>
    )
}

const ShareCard = ({ ref, profile, stats }) => (
    <div
        ref={ref}
        style={{
            position: 'absolute',
            left: '-9999px',
            width: '600px',
            padding: '40px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '24px'
        }}
    >
        <div style={{ textAlign: 'center', color: 'white' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>👑</div>
            <h2 style={{ fontSize: '32px', marginBottom: '8px', fontFamily: 'Fredoka' }}>{profile.username}</h2>
            <div style={{ fontSize: '18px', opacity: 0.9, marginBottom: '24px' }}>Chess.com Stats</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '24px' }}>
                <div><div style={{ fontSize: '36px', fontWeight: 700 }}>{stats.results.total.toLocaleString()}</div><div style={{ fontSize: '14px', opacity: 0.8 }}>Games</div></div>
                <div><div style={{ fontSize: '36px', fontWeight: 700 }}>{stats.results.winRate}%</div><div style={{ fontSize: '14px', opacity: 0.8 }}>Win Rate</div></div>
                <div><div style={{ fontSize: '36px', fontWeight: 700 }}>{stats.summary.bestRating}</div><div style={{ fontSize: '14px', opacity: 0.8 }}>Best Rating</div></div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '12px', padding: '16px', display: 'inline-block' }}>
                <div style={{ fontSize: '24px' }}>{stats.personality.emoji}</div>
                <div style={{ fontSize: '18px', fontWeight: 600 }}>{stats.personality.type}</div>
            </div>
        </div>
    </div>
)

export default Dashboard
