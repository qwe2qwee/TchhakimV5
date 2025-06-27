import { cacheAudio } from "@/lib/services/audioCache";
import { useAudioPlayer } from "expo-audio";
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
  pause: () => Promise<void>;
  play: () => Promise<void>;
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
    setCurrentPlayer: (player: AudioPlayerMethods) => Promise<void>;
    clearCurrentPlayer: () => void;
    updatePlaybackState: (
      id: string,
      state: Partial<AudioPlaybackState>
    ) => void;
    togglePlayPause: (id: string) => Promise<void>;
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
    setCurrentPlayer: async (player) => {
      const { currentPlayerId, players } = get();
      if (currentPlayerId === player.id) return;

      if (currentPlayerId && players[currentPlayerId]?.isPlaying) {
        const prevPlayer = playerRegistry.get(currentPlayerId);
        if (prevPlayer) {
          await prevPlayer.pause().catch(console.warn);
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
    togglePlayPause: async (id) => {
      const { currentPlayerId, players } = get();
      const player = playerRegistry.get(id);
      if (!player) return;

      if (id === currentPlayerId) {
        if (players[id]?.isPlaying) {
          await player.pause();
          set((state) => ({
            players: {
              ...state.players,
              [id]: { ...state.players[id], isPlaying: false },
            },
          }));
        } else {
          await player.play();
          set((state) => ({
            players: {
              ...state.players,
              [id]: { ...state.players[id], isPlaying: true },
            },
          }));
        }
      } else {
        await get().actions.setCurrentPlayer(player);
      }
    },
    seekAudio: async (id, position) => {
      const player = playerRegistry.get(id);
      if (!player) return;
      await player.seekTo(position);
      set((prev) => ({
        players: {
          ...prev.players,
          [id]: { ...prev.players[id], currentPosition: position },
        },
      }));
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

// --- Throttle Function ---
const throttle = <T extends (...args: any[]) => void>(
  func: T,
  limit: number
): T => {
  let lastFunc: ReturnType<typeof setTimeout>;
  let lastRan: number;
  return function (this: any, ...args: any[]) {
    if (!lastRan) {
      func.apply(this, args);
      lastRan = Date.now();
    } else {
      clearTimeout(lastFunc);
      lastFunc = setTimeout(() => {
        if (Date.now() - lastRan >= limit) {
          func.apply(this, args);
          lastRan = Date.now();
        }
      }, limit - (Date.now() - lastRan));
    }
  } as T;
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
    const styles = useDynamicStyles();
    const actions = useAudioActions();
    const playbackState = usePlaybackState(id);
    const currentPlayerId = useAudioStore((state) => state.currentPlayerId);
    const isCurrentAudio = currentPlayerId === id;
    const hasFinished = useRef(false);
    const audioCacheRef = useRef<Record<string, string>>({});

    const audioSource = useMemo(
      () => (localUri ? { uri: localUri } : null),
      [localUri]
    );
    const player = useAudioPlayer(audioSource, 250); // Increased update interval

    useEffect(() => {
      // Use cached audio if available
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
          }
        } catch (error) {
          console.warn("Audio loading failed:", error);
        }
      };

      loadAudio();

      return () => {
        isMounted = false;
      };
    }, [source]);

    useEffect(() => {
      if (!player || !audioSource) return;

      const playerMethods: AudioPlayerMethods = {
        id,
        pause: () => Promise.resolve(player.pause()),
        play: () => {
          hasFinished.current = false;
          return Promise.resolve(player.play());
        },
        seekTo: (position) => player.seekTo(position),
      };

      playerRegistry.set(id, playerMethods);

      // Throttle playback state updates
      const throttledUpdate = throttle((status: any) => {
        const durationFromStatus = status?.duration ?? duration;
        const isFinished =
          status?.didJustFinish ||
          status?.currentTime >= durationFromStatus - 0.1;

        if (isFinished && !hasFinished.current) {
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
          currentPosition: status?.currentTime ?? 0,
          duration: durationFromStatus,
          isPlaying: status?.playing ?? false,
        });
      }, 250); // Throttle to 4 updates/sec

      const subscription = player.addListener?.(
        "playbackStatusUpdate",
        throttledUpdate
      );

      return () => {
        subscription?.remove?.();
        playerRegistry.delete(id);
        if (isCurrentAudio && playbackState.isPlaying) {
          player.pause();
        }
      };
    }, [player, audioSource, id, duration, actions]);

    const handlePress = useCallback(async () => {
      if (!playerRegistry.get(id)) return;
      await actions.togglePlayPause(id);
    }, [actions, id]);

    const progressPercent = useMemo(() => {
      if (!isCurrentAudio || !playbackState.duration) return 0;
      return Math.min(
        100,
        (playbackState.currentPosition / playbackState.duration) * 100
      );
    }, [isCurrentAudio, playbackState.currentPosition, playbackState.duration]);

    const isLoading =
      !audioSource ||
      (isCurrentAudio &&
        playbackState.isPlaying &&
        playbackState.currentPosition === 0);

    if (!audioSource) {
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
          {isLoading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={styles.playIcon}>
              {isCurrentAudio && playbackState.isPlaying ? "⏸" : "▶️"}
            </Text>
          )}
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
