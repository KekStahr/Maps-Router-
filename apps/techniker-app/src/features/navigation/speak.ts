import * as Speech from "expo-speech";

/** Ansage auf Deutsch. Eine laufende, veraltete Ansage wird abgebrochen. */
export function speak(text: string): void {
  void Speech.stop();
  Speech.speak(text, { language: "de-DE" });
}

export const stopSpeaking = (): void => void Speech.stop();
