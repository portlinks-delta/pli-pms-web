"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause, Square, Volume2 } from "lucide-react";

interface Props {
  text: string;
  chunkSize?: number; // number of characters per chunk
}

export default function TextToSpeech({ text, chunkSize = 2000 }: Props) {
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [currentChunkIndex, setCurrentChunkIndex] = useState(0);
  const chunksRef = useRef<string[]>([]);

  useEffect(() => {
    // split text into chunks
    const words = text.split(/\s+/);
    const chunks: string[] = [];
    let temp = "";

    for (let word of words) {
      if ((temp + " " + word).length > chunkSize) {
        chunks.push(temp);
        temp = word;
      } else {
        temp += (temp ? " " : "") + word;
      }
    }
    if (temp) chunks.push(temp);

    chunksRef.current = chunks;
    setCurrentChunkIndex(0);
  }, [text, chunkSize]);

  const playChunk = (index: number) => {
    if (!chunksRef.current[index]) {
      setSpeaking(false);
      setCurrentChunkIndex(0);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunksRef.current[index]);
    utterance.lang = "en-US";
    utterance.rate = 1;

    utterance.onend = () => {
      setCurrentChunkIndex((prev) => prev + 1);
      if (!paused) playChunk(index + 1);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const play = () => {
    window.speechSynthesis.cancel();
    setPaused(false);
    setSpeaking(true);
    playChunk(currentChunkIndex);
  };

  const pause = () => {
    window.speechSynthesis.pause();
    setPaused(true);
  };

  const resume = () => {
    window.speechSynthesis.resume();
    setPaused(false);
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
    setCurrentChunkIndex(0);
  };

  return (
    <div className="border rounded-xl p-4 max-w-md mx-auto">
      <div className="flex items-center gap-2 mb-3">
        <Volume2 size={18} />
        <span className="text-sm font-medium">Listen to article</span>
      </div>

      <div className="flex gap-3 justify-center">
        {!speaking && (
          <Button size="icon" onClick={play}>
            <Play size={18} />
          </Button>
        )}
        {speaking && !paused && (
          <Button size="icon" onClick={pause}>
            <Pause size={18} />
          </Button>
        )}
        {speaking && paused && (
          <Button size="icon" onClick={resume}>
            <Play size={18} />
          </Button>
        )}
        {speaking && (
          <Button size="icon" variant="destructive" onClick={stop}>
            <Square size={18} />
          </Button>
        )}
      </div>
    </div>
  );
}
