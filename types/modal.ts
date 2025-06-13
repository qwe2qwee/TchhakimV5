// types/modal.ts
export enum ModalStrategy {
  TIME_BASED = "time_based",
  ACTION_BASED = "action_based",
  SMART_TIMING = "smart_timing",
  SCREEN_BASED = "screen_based", // New: Show on specific screens
  SESSION_BASED = "session_based", // New: Show after X sessions
}

export type UserPreference = "allow" | "reduce" | "disable";

export type LanguageType = "ar" | "en" | "fr";

export interface ModalConfig {
  strategy: ModalStrategy;
  minTimeBetweenShows: number; // milliseconds
  actionsThreshold: number;
  maxShowsPerDay: number;
  cooldownAfterDismiss: number; // milliseconds
  respectUserPreference: boolean;
  // New configurations
  sessionsThreshold?: number; // Show after X app sessions
  targetScreens?: string[]; // Specific screens to show modal on
  minSessionDuration?: number; // Minimum session time before showing
  enableA11y?: boolean; // Accessibility enhancements
}

export interface ModalAnalytics {
  totalShows: number;
  lastShownAt: number | null;
  actionCount: number;
  userPreference: UserPreference;
  userDismissedToday: boolean;
  // Enhanced analytics
  conversionRate?: number;
  sessionCount?: number;
  averageTimeToShow?: number;
  dismissalReasons?: string[];
}

export interface ModalStore {
  // State
  isModalVisible: boolean;
  lastShownAt: number | null;
  actionCount: number;
  dailyShowCount: number;
  lastResetDate: string;
  userDismissedToday: boolean;
  userPreference: UserPreference;
  config: ModalConfig;
  // New state
  sessionCount: number;
  currentSessionStart: number | null;
  lastActiveScreen: string | null;

  // Actions
  showModal: () => void;
  hideModal: (userDismissed?: boolean, reason?: string) => void;
  incrementActionCount: () => void;
  shouldShowModal: () => boolean;
  triggerModalCheck: (screenName?: string) => void;
  setUserPreference: (preference: UserPreference) => void;
  updateConfig: (config: Partial<ModalConfig>) => void;
  getAnalytics: () => ModalAnalytics;
  reset: () => void;
  // New actions
  startSession: () => void;
  endSession: () => void;
  trackScreenVisit: (screenName: string) => void;
}
