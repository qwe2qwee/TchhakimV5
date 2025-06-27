import {
  AudioModule,
  RecordingPresets,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { useEffect, useRef, useState } from "react";

export function useVoiceRecorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 200); // تحديث كل 200ms
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const isStarting = useRef(false);

  useEffect(() => {
    (async () => {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      setHasPermission(status.granted);
    })();
  }, []);

  const startRecording = async () => {
    if (isStarting.current || recorder.isRecording) return;
    isStarting.current = true;

    try {
      await recorder.prepareToRecordAsync();
      await new Promise((res) => setTimeout(res, 200));
      await recorder.record();
      console.log("🎙️ Recording started...");
    } catch (err) {
      console.error("❌ Error while starting recording:", err);
    } finally {
      isStarting.current = false;
    }
  };

  const stopRecording = async () => {
    if (!recorder.isRecording) {
      console.warn("⛔ Tried to stop, but not recording.");
      return null;
    }

    try {
      await recorder.stop();
      await new Promise((res) => setTimeout(res, 100));

      const durationSeconds = (recorderState?.durationMillis ?? 0) / 1000;

      const result = {
        uri: recorder.uri,
        duration: durationSeconds,
      };

      console.log("🎤 Recording stopped:", result);
      return result;
    } catch (err) {
      console.error("❌ Error while stopping recording:", err);
      return null;
    }
  };

  return {
    startRecording,
    stopRecording,
    isRecording: recorder.isRecording,
    hasPermission,
  };
}
