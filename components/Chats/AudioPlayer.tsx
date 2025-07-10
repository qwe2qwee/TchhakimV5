import { cacheAudio } from "@/lib/services/audioCache";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// --- Types ---
interface AudioPlayerMethods {
  id: string;
  pause: () => void;
  play: () => void;
  seekTo: (position: number) => Promise<void>;
}

interface AudioPlaybackState {
  currentPosition: number;
  duration: number;
  isPlaying: boolean;
}

interface AudioState {
  currentPlayerId: string | null;
  players: Record<string, AudioPlaybackState>;
  actions: {
    setCurrentPlayer: (player: AudioPlayerMethods) => void;
    clearCurrentPlayer: () => void;
    updatePlaybackState: (
      id: string,
      state: Partial<AudioPlaybackState>
    ) => void;
    togglePlayPause: (id: string) => void;
    seekAudio: (id: string, position: number) => Promise<void>;
  };
}

// --- Player Registry ---
const playerRegistry = new Map<string, AudioPlayerMethods>();

// --- Zustand Store ---
export const useAudioStore = create<AudioState>((set, get) => ({
  currentPlayerId: null,
  players: {},

  actions: {
    setCurrentPlayer: (player) => {
      const { currentPlayerId, players } = get();
      if (currentPlayerId === player.id) return;

      // إيقاف المشغل السابق
      if (currentPlayerId && players[currentPlayerId]?.isPlaying) {
        const prevPlayer = playerRegistry.get(currentPlayerId);
        if (prevPlayer) {
          prevPlayer.pause();
        }
        set((state) => ({
          players: {
            ...state.players,
            [currentPlayerId]: {
              ...state.players[currentPlayerId],
              isPlaying: false,
            },
          },
        }));
      }

      // تشغيل المشغل الجديد
      set((state) => ({
        currentPlayerId: player.id,
        players: {
          ...state.players,
          [player.id]: {
            ...state.players[player.id],
            currentPosition: 0,
            isPlaying: true,
          },
        },
      }));
    },

    clearCurrentPlayer: () => set({ currentPlayerId: null }),

    updatePlaybackState: (id, state) => {
      set((prev) => {
        const current = prev.players[id] || {
          currentPosition: 0,
          duration: 0,
          isPlaying: false,
        };

        const hasChanged = Object.keys(state).some(
          (key) =>
            current[key as keyof AudioPlaybackState] !==
            state[key as keyof typeof state]
        );

        return hasChanged
          ? {
              players: {
                ...prev.players,
                [id]: { ...current, ...state },
              },
            }
          : prev;
      });
    },

    togglePlayPause: (id) => {
      const { currentPlayerId, players } = get();
      const player = playerRegistry.get(id);
      if (!player) return;

      if (id === currentPlayerId) {
        if (players[id]?.isPlaying) {
          player.pause();
          set((state) => ({
            players: {
              ...state.players,
              [id]: { ...state.players[id], isPlaying: false },
            },
          }));
        } else {
          player.play();
          set((state) => ({
            players: {
              ...state.players,
              [id]: { ...state.players[id], isPlaying: true },
            },
          }));
        }
      } else {
        get().actions.setCurrentPlayer(player);
      }
    },

    seekAudio: async (id, position) => {
      const player = playerRegistry.get(id);
      if (!player) return;

      try {
        await player.seekTo(position);
        set((prev) => ({
          players: {
            ...prev.players,
            [id]: { ...prev.players[id], currentPosition: position },
          },
        }));
      } catch (error) {
        console.warn("Seek failed:", error);
      }
    },
  },
}));

// --- Hooks ---
export const useAudioActions = () => useAudioStore((state) => state.actions);
export const usePlaybackState = (id: string) =>
  useAudioStore(
    useShallow(
      (state) =>
        state.players[id] ?? {
          currentPosition: 0,
          duration: 0,
          isPlaying: false,
        }
    )
  );

// --- Utils ---
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
};

// --- Dynamic Styles Hook ---
const useDynamicStyles = () => {
  const dimensions = useRef(Dimensions.get("window"));

  useEffect(() => {
    const handler = ({ window }: { window: typeof dimensions.current }) => {
      dimensions.current = window;
    };

    const subscription = Dimensions.addEventListener("change", handler);
    return () => subscription?.remove();
  }, []);

  return useMemo(() => {
    const { width, height } = dimensions.current;
    const isTablet = width > 768;
    const buttonSize = isTablet ? 40 : 32;
    const fontSize = isTablet ? 18 : 16;
    const iconSize = isTablet ? 20 : 16;
    const progressHeight = isTablet ? 3 : 2;
    const spacing = isTablet ? 12 : 8;

    return StyleSheet.create({
      container: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: width * 0.02,
        paddingVertical: height * 0.01,
        backgroundColor: "#DCF8C6",
        borderRadius: 16,
        maxWidth: "80%",
        marginVertical: 4,
        minHeight: buttonSize + height * 0.02,
        minWidth: width * 0.6,
      },
      playButton: {
        width: buttonSize,
        height: buttonSize,
        borderRadius: buttonSize / 2,
        backgroundColor: "#34B7F1",
        justifyContent: "center",
        alignItems: "center",
        marginRight: spacing,
      },
      playIcon: {
        fontSize: iconSize,
        color: "white",
      },
      progressContainer: {
        flex: 1,
        justifyContent: "center",
      },
      durationText: {
        fontSize: Math.max(10, fontSize * 0.75),
        color: "#666",
        marginTop: 2,
        textAlign: "right",
      },
      errorText: {
        fontSize: Math.max(10, fontSize * 0.75),
        color: "#999",
        fontStyle: "italic",
        textAlign: "center",
      },
      progressBar: {
        height: progressHeight,
        backgroundColor: "#e0e0e0",
        borderRadius: progressHeight / 2,
        overflow: "hidden",
        marginVertical: 4,
      },
      progressFill: {
        height: "100%",
        backgroundColor: "#34B7F1",
        borderRadius: progressHeight / 2,
      },
    });
  }, []);
};

// --- Memoized Progress Bar ---
const ProgressBar = React.memo(
  ({ percent, styles }: { percent: number; styles: any }) => (
    <View style={styles.progressBar}>
      <View style={[styles.progressFill, { width: `${percent}%` }]} />
    </View>
  )
);

// --- AudioPlayer Component ---
interface AudioPlayerProps {
  source: string;
  duration: number;
  id: string;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = React.memo(
  ({ source, duration, id }) => {
    const [localUri, setLocalUri] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const styles = useDynamicStyles();
    const actions = useAudioActions();
    const playbackState = usePlaybackState(id);
    const currentPlayerId = useAudioStore((state) => state.currentPlayerId);
    const isCurrentAudio = currentPlayerId === id;
    const hasFinished = useRef(false);
    const audioCacheRef = useRef<Record<string, string>>({});

    // إنشاء مصدر الصوت
    const audioSource = useMemo(
      () => (localUri ? { uri: localUri } : null),
      [localUri]
    );

    // إنشاء مشغل الصوت
    const player = useAudioPlayer(audioSource, 250);
    const status = useAudioPlayerStatus(player);

    // تحميل الصوت
    useEffect(() => {
      if (audioCacheRef.current[source]) {
        setLocalUri(audioCacheRef.current[source]);
        return;
      }

      let isMounted = true;
      const loadAudio = async () => {
        try {
          const uri = source.startsWith("file://")
            ? source
            : await cacheAudio(source);

          if (isMounted) {
            audioCacheRef.current[source] = uri;
            setLocalUri(uri);
            setError(null);
          }
        } catch (err) {
          console.warn("Audio loading failed:", err);
          if (isMounted) {
            setError("فشل في تحميل الصوت");
          }
        }
      };

      loadAudio();
      return () => {
        isMounted = false;
      };
    }, [source]);

    // تسجيل المشغل وإدارة الحالة
    useEffect(() => {
      if (!player || !audioSource) return;

      const playerMethods: AudioPlayerMethods = {
        id,
        pause: () => {
          player.pause();
        },
        play: () => {
          hasFinished.current = false;
          player.play();
        },
        seekTo: (position) => player.seekTo(position),
      };

      playerRegistry.set(id, playerMethods);

      return () => {
        playerRegistry.delete(id);
        if (isCurrentAudio && playbackState.isPlaying) {
          player.pause();
        }
      };
    }, [player, audioSource, id]);

    // مراقبة حالة التشغيل
    useEffect(() => {
      if (!status || !player) return;

      const durationFromStatus = status.duration ?? duration;
      const isFinished =
        status.didJustFinish ||
        (status.currentTime >= durationFromStatus - 0.1 &&
          durationFromStatus > 0);

      if (isFinished && !hasFinished.current && status.currentTime > 0) {
        hasFinished.current = true;
        player.pause();
        actions.updatePlaybackState(id, {
          currentPosition: 0,
          isPlaying: false,
        });
        actions.clearCurrentPlayer();
        player.seekTo(0).catch(() => {});
        return;
      }

      actions.updatePlaybackState(id, {
        currentPosition: status.currentTime ?? 0,
        duration: durationFromStatus,
        isPlaying: status.playing ?? false,
      });
    }, [status, id, duration, actions, player]);

    // معالج النقر
    const handlePress = useCallback(() => {
      if (!playerRegistry.get(id)) return;
      actions.togglePlayPause(id);
    }, [actions, id]);

    // حساب نسبة التقدم
    const progressPercent = useMemo(() => {
      if (!isCurrentAudio || !playbackState.duration) return 0;
      return Math.min(
        100,
        (playbackState.currentPosition / playbackState.duration) * 100
      );
    }, [isCurrentAudio, playbackState.currentPosition, playbackState.duration]);

    // حالة التحميل
    const isLoading = !audioSource || (!status?.isLoaded && !error);

    // حالة الخطأ
    if (error) {
      return (
        <View style={styles.container}>
          <View style={styles.playButton}>
            <Text style={styles.playIcon}>❌</Text>
          </View>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      );
    }

    // حالة التحميل
    if (isLoading) {
      return (
        <View style={styles.container}>
          <View style={styles.playButton}>
            <ActivityIndicator size="small" color="white" />
          </View>
          <Text style={styles.errorText}>جاري تحميل الصوت...</Text>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <TouchableOpacity
          onPress={handlePress}
          style={styles.playButton}
          disabled={isLoading}
        >
          <Text style={styles.playIcon}>
            {isCurrentAudio && playbackState.isPlaying ? "⏸" : "▶️"}
          </Text>
        </TouchableOpacity>

        <View style={styles.progressContainer}>
          <ProgressBar percent={progressPercent} styles={styles} />
          <Text style={styles.durationText}>
            {formatTime(playbackState.currentPosition)} /{" "}
            {formatTime(playbackState.duration)}
          </Text>
        </View>
      </View>
    );
  },
  (prevProps, nextProps) =>
    prevProps.source === nextProps.source &&
    prevProps.duration === nextProps.duration &&
    prevProps.id === nextProps.id
);

AudioPlayer.displayName = "AudioPlayer";
