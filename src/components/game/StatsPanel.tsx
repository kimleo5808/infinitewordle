import styles from './game.module.css';
import type { GameStats } from './types';

interface StatsPanelProps {
  stats: GameStats;
}

function average(stats: GameStats): string {
  if (stats.gamesWon === 0) return '—';
  let sum = 0;
  for (let i = 0; i < stats.guessDistribution.length; i++) {
    sum += (stats.guessDistribution[i] ?? 0) * (i + 1);
  }
  return (sum / stats.gamesWon).toFixed(1);
}

function winRate(stats: GameStats): string {
  if (stats.gamesPlayed === 0) return '—';
  return Math.round((stats.gamesWon / stats.gamesPlayed) * 100) + '%';
}

export function StatsPanel({ stats }: StatsPanelProps) {
  return (
    <div className={styles.statsRow} aria-label="Game statistics">
      <div className={styles.statCell}>
        <div className={styles.statValue}>{stats.gamesPlayed}</div>
        <div className={styles.statLabel}>Played</div>
      </div>
      <div className={styles.statCell}>
        <div className={styles.statValue}>{winRate(stats)}</div>
        <div className={styles.statLabel}>Win Rate</div>
      </div>
      <div className={styles.statCell}>
        <div className={styles.statValue}>{stats.currentStreak}</div>
        <div className={styles.statLabel}>Streak</div>
      </div>
      <div className={styles.statCell}>
        <div className={styles.statValue}>{average(stats)}</div>
        <div className={styles.statLabel}>Avg</div>
      </div>
    </div>
  );
}
