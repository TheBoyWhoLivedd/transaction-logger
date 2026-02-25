import React, { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUploadAudioMutation } from "../transactionsApiSlice";
import { useAuth } from "@clerk/clerk-react";
import { useMediaRecorder } from "@/hooks/use-media-recorder";
import { formatDuration } from "@/lib/utils";
import { Mic, Square, Send, Trash2, Loader2, AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const WaveformBars: React.FC<{ analyserNode: AnalyserNode }> = ({
  analyserNode,
}) => {
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number>(0);
  const BAR_COUNT = 24;

  useEffect(() => {
    const dataArray = new Uint8Array(analyserNode.frequencyBinCount);

    const animate = () => {
      analyserNode.getByteFrequencyData(dataArray);
      const step = Math.floor(dataArray.length / BAR_COUNT);
      for (let i = 0; i < BAR_COUNT; i++) {
        const value = dataArray[i * step] / 255;
        const height = Math.max(12, value * 100);
        if (barsRef.current[i]) {
          barsRef.current[i]!.style.height = `${height}%`;
        }
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(rafRef.current);
  }, [analyserNode]);

  return (
    <div className="flex items-center justify-center gap-[3px] h-12">
      {Array.from({ length: BAR_COUNT }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            barsRef.current[i] = el;
          }}
          className="w-1 rounded-full bg-red-500 transition-[height] duration-75"
          style={{ height: "12%" }}
        />
      ))}
    </div>
  );
};

export const AudioUploadComponent: React.FC<{
  onUploadSuccess: () => void;
}> = ({ onUploadSuccess }) => {
  const { userId } = useAuth();
  const [uploadAudio, { isLoading }] = useUploadAudioMutation();
  const {
    status,
    duration,
    audioBlob,
    audioUrl,
    error,
    analyserNode,
    startRecording,
    stopRecording,
    discardRecording,
  } = useMediaRecorder();

  const handleSend = async () => {
    if (!audioBlob) return;

    const toastId = toast.loading("Uploading audio...");
    try {
      const formData = new FormData();
      formData.append("file", audioBlob, "recording.webm");
      formData.append("clerkId", userId || "");

      await uploadAudio(formData).unwrap();
      toast.success("Audio uploaded successfully", { id: toastId });
      discardRecording();
      onUploadSuccess();
    } catch {
      toast.dismiss(toastId);
    }
  };

  const fadeVariants = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  };

  return (
    <div className="flex flex-col items-center py-6 min-h-[220px] justify-center">
      <AnimatePresence mode="wait">
        {/* Error state */}
        {status === "error" && (
          <motion.div
            key="error"
            variants={fadeVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col items-center gap-4 text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
            <p className="text-sm text-destructive max-w-[260px]">{error}</p>
            <Button variant="outline" size="sm" onClick={startRecording}>
              Try Again
            </Button>
          </motion.div>
        )}

        {/* Idle state */}
        {status === "idle" && (
          <motion.div
            key="idle"
            variants={fadeVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col items-center gap-3"
          >
            <button
              onClick={startRecording}
              className="group relative flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              <Mic className="h-8 w-8" />
            </button>
            <p className="text-sm font-medium">Tap to record</p>
            <p className="text-xs text-muted-foreground">
              Describe your transaction by voice
            </p>
          </motion.div>
        )}

        {/* Recording state */}
        {status === "recording" && (
          <motion.div
            key="recording"
            variants={fadeVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col items-center gap-4 w-full"
          >
            <div className="relative">
              {/* Pulsing ring */}
              <span className="absolute inset-0 rounded-full bg-red-500/20 animate-ping" />
              <button
                onClick={stopRecording}
                className="relative flex h-20 w-20 items-center justify-center rounded-full bg-red-500 text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
              >
                <Square className="h-6 w-6 fill-current" />
              </button>
            </div>

            <p className="text-lg font-mono font-semibold tabular-nums">
              {formatDuration(duration)}
            </p>

            {analyserNode && <WaveformBars analyserNode={analyserNode} />}

            <button
              onClick={() => {
                stopRecording();
                // Small delay so the recorder can finalize, then discard
                setTimeout(discardRecording, 100);
              }}
              className="text-sm text-muted-foreground hover:text-destructive transition-colors"
            >
              Cancel
            </button>
          </motion.div>
        )}

        {/* Preview / stopped state */}
        {status === "stopped" && audioUrl && (
          <motion.div
            key="stopped"
            variants={fadeVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-col items-center gap-4 w-full"
          >
            <audio src={audioUrl} controls className="w-full max-w-xs" />

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={discardRecording}
                disabled={isLoading}
                className="gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Discard
              </Button>
              <Button onClick={handleSend} disabled={isLoading} className="gap-2">
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {isLoading ? "Sending..." : "Send"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
