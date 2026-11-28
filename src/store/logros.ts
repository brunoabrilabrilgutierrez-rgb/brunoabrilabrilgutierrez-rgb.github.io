export interface AchievementProgressState {
  unlockedAt: Record<string, string>;
  equippedTitleId: string | null;
}

export const emptyAchievements = (): AchievementProgressState => ({
  unlockedAt: {},
  equippedTitleId: null,
});
