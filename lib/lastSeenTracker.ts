// lib/lastSeenTracker.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, AppStateStatus } from "react-native";
import { supabase } from "./supabase";

class LastSeenTracker {
  private updateInterval: number = 5 * 60 * 1000; // 5 minutes
  private lastUpdateTime: number = 0;
  private currentUserId: string | null = null;
  private updateTimer: ReturnType<typeof setInterval> | null = null;
  private appState: AppStateStatus = AppState.currentState;
  private appStateSubscription: ReturnType<
    typeof AppState.addEventListener
  > | null = null;

  constructor() {
    this.setupAppStateListener();
  }

  startTracking(userId: string) {
    if (this.currentUserId === userId) return;

    this.stopTracking();
    this.currentUserId = userId;

    this.updateLastSeen(true);
    if (this.appState === "active") {
      this.setupPeriodicUpdates();
    }

    this.storeUserId(userId);
  }
  stopTracking() {
    this.clearUpdateTimer();

    if (this.currentUserId) {
      this.setOfflineStatus(); // فقط هذا كافي
    }

    this.currentUserId = null;
    this.lastUpdateTime = 0;
    this.removeStoredUserId();
  }

  async trackActivity() {
    if (!this.currentUserId || this.appState !== "active") return;

    const now = Date.now();
    if (now - this.lastUpdateTime < 30_000) return;

    await this.updateLastSeen();
  }

  private async updateLastSeen(force: boolean = false) {
    if (!this.currentUserId) return;

    const now = Date.now();
    if (!force && now - this.lastUpdateTime < this.updateInterval) return;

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
        console.log("✅ Last seen updated");
      }
    } catch (error) {
      console.error("Error updating last seen:", error);
    }
  }

  private setupPeriodicUpdates() {
    this.clearUpdateTimer();
    this.runUpdateLoop(); // أكثر أمانًا لتفادي async overlap
  }

  private clearUpdateTimer() {
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }
  }

  private setupAppStateListener() {
    this.appStateSubscription = AppState.addEventListener(
      "change",
      (nextAppState) => {
        console.log("📱 App state:", this.appState, "→", nextAppState);

        if (
          this.appState === "active" &&
          nextAppState.match(/inactive|background/)
        ) {
          this.handleAppBackground();
        } else if (
          this.appState.match(/inactive|background/) &&
          nextAppState === "active"
        ) {
          this.handleAppForeground();
        }

        this.appState = nextAppState;
      }
    );
  }

  private handleAppBackground() {
    console.log("📴 App to background - marking offline");
    this.clearUpdateTimer();
    this.setOfflineStatus();
  }

  private async handleAppForeground() {
    console.log("📲 App to foreground - resuming");

    if (!this.currentUserId) {
      const storedUserId = await this.getStoredUserId();
      if (storedUserId) this.currentUserId = storedUserId;
    }

    if (this.currentUserId) {
      this.updateLastSeen(true);
      this.setupPeriodicUpdates();
    }
  }

  private async runUpdateLoop() {
    if (this.appState !== "active" || !this.currentUserId) return;

    await this.updateLastSeen();
    this.updateTimer = setTimeout(
      () => this.runUpdateLoop(),
      this.updateInterval
    );
  }

  private async setOfflineStatus() {
    if (!this.currentUserId) return;

    try {
      const { error, status } = await supabase
        .from("users")
        .update({
          last_seen: new Date().toISOString(),
          is_online: false,
        })
        .eq("user_id", this.currentUserId);

      console.log("🛑 User marked as offline");
    } catch (error) {
      console.error("Error setting offline status:", error);
    }
  }

  private async storeUserId(userId: string) {
    try {
      await AsyncStorage.setItem("tracking_user_id", userId);
    } catch (error) {
      console.error("Error storing user ID:", error);
    }
  }

  private async getStoredUserId(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem("tracking_user_id");
    } catch (error) {
      console.error("Error getting stored user ID:", error);
      return null;
    }
  }

  private async removeStoredUserId() {
    try {
      await AsyncStorage.removeItem("tracking_user_id");
    } catch (error) {
      console.error("Error removing stored user ID:", error);
    }
  }

  setUpdateInterval(intervalMs: number) {
    this.updateInterval = intervalMs;

    if (this.updateTimer && this.currentUserId && this.appState === "active") {
      this.setupPeriodicUpdates();
    }
  }

  async cleanup() {
    this.clearUpdateTimer();

    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }

    await this.setOfflineStatus();
  }
}

export const lastSeenTracker = new LastSeenTracker();

export const ACTIVITY_EVENTS = {
  API_CALL: "api_call",
  PURCHASE: "purchase",
  MESSAGE_SENT: "message_sent",
  BUTTON_PRESS: "button_press",
} as const;

export const trackUserActivity = (event: keyof typeof ACTIVITY_EVENTS) => {
  const immediateEvents = [
    ACTIVITY_EVENTS.PURCHASE,
    ACTIVITY_EVENTS.MESSAGE_SENT,
    ACTIVITY_EVENTS.API_CALL,
    ACTIVITY_EVENTS.BUTTON_PRESS,
  ];

  if (immediateEvents.includes(ACTIVITY_EVENTS[event])) {
    lastSeenTracker.trackActivity();
  }
};

export const setupLastSeenTracking = () => {
  console.log("📡 Last seen tracking initialized");
  return lastSeenTracker;
};

export const cleanupLastSeenTracking = async () => {
  await lastSeenTracker.cleanup();
};
