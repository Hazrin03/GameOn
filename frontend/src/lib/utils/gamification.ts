/**
 * Gamification utility functions for XP and Leveling
 */

/**
 * Calculates the XP required to reach the NEXT level from a given level.
 * Formula: RoundDown(25 * (currentLevel ^ 1.8) / 5) * 5
 * Examples:
 * Lvl 1: 25 XP
 * Lvl 2: 85 XP
 * Lvl 3: 175 XP
 * Lvl 4: 300 XP
 * Lvl 5: 450 XP
 */
export const getRequiredXpForLevel = (level: number): number => {
  return Math.floor((25 * Math.pow(level, 1.8)) / 5) * 5
}

/**
 * Takes current XP/Level and XP gain, returns updated XP/Level.
 * Handles multiple level-ups.
 */
export const calculateLevelUpdate = (currentXp: number, currentLevel: number, xpGain: number) => {
  let newXp = currentXp + xpGain
  let newLevel = currentLevel
  
  let xpRequired = getRequiredXpForLevel(newLevel)

  while (newXp >= xpRequired) {
    newXp -= xpRequired
    newLevel++
    xpRequired = getRequiredXpForLevel(newLevel)
  }

  return { newXp, newLevel }
}
