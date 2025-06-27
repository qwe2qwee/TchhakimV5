// lib/lastSeenTracker.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, AppStateStatus } from "react-native";
import { supabase } from "./supabase";

class LastSeenTracker {
  private updateInterval: number = 5 * 60 * 1000; // 5 minutes
  private lastUpdateTime: number = 0;
  private currentUserId: string | null = null;
  private updateTimer: NodeJS.Timeout | null = null;
  private appState: AppStateStatus = AppState.currentState;
  private appStateSubscription: any = null;

  constructor() {
    this.setupAppStateListener();
  }

  /**
   * Initialize tracking for a user
   */
  startTracking(userId: string) {
    if (this.currentUserId === userId) return;

    this.stopTracking();
    this.currentUserId = userId;

    // Update immediately on start
    this.updateLastSeen(true);

    // Set up periodic updates only when app is active
    if (this.appState === "active") {
      this.setupPeriodicUpdates();
    }

    // Store user ID for app state changes
    this.storeUserId(userId);
  }

  /**
   * Stop tracking (on logout)
   */
  stopTracking() {
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }

    // Final update before stopping
    if (this.currentUserId) {
      this.updateLastSeen(true);
      this.setOfflineStatus();
    }

    this.currentUserId = null;
    this.lastUpdateTime = 0;
    this.removeStoredUserId();
  }

  /**
   * Manual trigger for important actions
   */
  async trackActivity() {
    if (!this.currentUserId || this.appState !== "active") return;
    await this.updateLastSeen();
  }

  /**
   * Update last seen with smart throttling
   */
  private async updateLastSeen(force: boolean = false) {
    if (!this.currentUserId) return;

    const now = Date.now();

    // Throttle updates (don't update if last update was recent)
    if (!force && now - this.lastUpdateTime < this.updateInterval) {
      return;
    }

    try {
      const { error } = await supabase
        .from("users")
        .update({
          last_seen: new Date().toISOString(),
          is_online: this.appState === "active",
        })
        .eq("user_id", this.currentUserId);

      if (error) {
        console.error("Failed to update last seen:", error);
      } else {
        this.lastUpdateTime = now;
        console.log("Last seen updated successfully");
      }
    } catch (error) {
      console.error("Error updating last seen:", error);
    }
  }

  /**
   * Set up periodic updates while app is active
   */
  private setupPeriodicUpdates() {
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
    }

    this.updateTimer = setInterval(() => {
      if (this.appState === "active") {
        this.updateLastSeen();
      }
    }, this.updateInterval);
  }

  /**
   * Handle React Native AppState changes
   */
  private setupAppStateListener() {
    this.appStateSubscription = AppState.addEventListener(
      "change",
      (nextAppState) => {
        console.log("App state changed:", this.appState, "->", nextAppState);

        if (
          this.appState === "active" &&
          nextAppState.match(/inactive|background/)
        ) {
          // App is going to background
          this.handleAppBackground();
        } else if (
          this.appState.match(/inactive|background/) &&
          nextAppState === "active"
        ) {
          // App is coming to foreground
          this.handleAppForeground();
        }

        this.appState = nextAppState;
      }
    );
  }

  /**
   * Handle app going to background
   */
  private handleAppBackground() {
    console.log("App going to background - updating offline status");

    // Stop periodic updates
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }

    // Update last seen and set offline
    this.setOfflineStatus();
  }

  /**
   * Handle app coming to foreground
   */
  private async handleAppForeground() {
    console.log("App coming to foreground - resuming tracking");

    // Restore user from storage if needed
    if (!this.currentUserId) {
      const storedUserId = await this.getStoredUserId();
      if (storedUserId) {
        this.currentUserId = storedUserId;
      }
    }

    if (this.currentUserId) {
      // Update last seen immediately
      this.updateLastSeen(true);

      // Resume periodic updates
      this.setupPeriodicUpdates();
    }
  }

  /**
   * Mark user as offline
   */
  private async setOfflineStatus() {
    if (!this.currentUserId) return;

    try {
      await supabase
        .from("users")
        .update({
          last_seen: new Date().toISOString(),
          is_online: false,
        })
        .eq("user_id", this.currentUserId);

      console.log("User marked as offline");
    } catch (error) {
      console.error("Error updating offline status:", error);
    }
  }

  /**
   * Store user ID in AsyncStorage for app state recovery
   */
  private async storeUserId(userId: string) {
    try {
      await AsyncStorage.setItem("tracking_user_id", userId);
    } catch (error) {
      console.error("Error storing user ID:", error);
    }
  }

  /**
   * Get stored user ID from AsyncStorage
   */
  private async getStoredUserId(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem("tracking_user_id");
    } catch (error) {
      console.error("Error getting stored user ID:", error);
      return null;
    }
  }

  /**
   * Remove stored user ID
   */
  private async removeStoredUserId() {
    try {
      await AsyncStorage.removeItem("tracking_user_id");
    } catch (error) {
      console.error("Error removing stored user ID:", error);
    }
  }

  /**
   * Configure update interval
   */
  setUpdateInterval(intervalMs: number) {
    this.updateInterval = intervalMs;

    // Restart periodic updates with new interval
    if (this.updateTimer && this.currentUserId && this.appState === "active") {
      this.setupPeriodicUpdates();
    }
  }

  /**
   * Cleanup method
   */
  cleanup() {
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
    }

    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
    }

    this.setOfflineStatus();
  }
}

// Export singleton instance
export const lastSeenTracker = new LastSeenTracker();

// Activity events to track
export const ACTIVITY_EVENTS = {
  PAGE_VIEW: "page_view",
  USER_INTERACTION: "user_interaction",
  API_CALL: "api_call",
  PURCHASE: "purchase",
  MESSAGE_SENT: "message_sent",
  BUTTON_PRESS: "button_press",
  SCREEN_FOCUS: "screen_focus",
} as const;

// Smart activity tracker for specific events
export const trackUserActivity = (event: keyof typeof ACTIVITY_EVENTS) => {
  // Only track certain high-value events immediately
  const immediateEvents = [
    ACTIVITY_EVENTS.PURCHASE,
    ACTIVITY_EVENTS.MESSAGE_SENT,
    ACTIVITY_EVENTS.API_CALL,
    ACTIVITY_EVENTS.BUTTON_PRESS,
  ];

  if (immediateEvents.includes(event as any)) {
    lastSeenTracker.trackActivity();
  }
  // Other events rely on periodic updates
};

// React Native specific utilities
export const setupLastSeenTracking = () => {
  console.log("Last seen tracking initialized for React Native");
  return lastSeenTracker;
};

// Cleanup function for app unmount
export const cleanupLastSeenTracking = () => {
  lastSeenTracker.cleanup();
};
