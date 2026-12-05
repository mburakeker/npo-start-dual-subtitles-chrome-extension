import {
  storageKeyAutoPauseEnabled,
  storageKeyReplaceSubtitlesEnabled,
  storageKeySelectedLanguage,
  storageKeyWordClickEnabled,
} from "./keys";
import { log } from "../shared/log";
import { safeStorageGet, safeStorageSet } from "../shared/storage";
import {
  currentSelectedLanguage,
  isAutoPauseEnabled,
  isReplaceSubtitlesEnabled,
  isWordClickEnabled,
  resolveReplaceSubtitlesSetting,
  setAutoPauseEnabled,
  setReplaceSubtitlesEnabled,
  shouldRunWordClick,
  setCurrentSelectedLanguage,
  setWordClickEnabled,
} from "./state";
import { cueTextTrack } from "../cues/monitor-state";
import {
  isTranslationActive,
  lastText,
  lastTranslatedText,
  setLastTranslatedText,
} from "../translation/state";
import { addTranslatedSubtitle } from "../cues/overlay";
import { getSubtitleOverlayElement } from "../cues/text";
import { isPausedByWordHover, setPausedByWordHover } from "../words/state";
import {
  clearCueTranslationCache,
  prefetchUpcomingCues,
  requestCueTranslation,
} from "../translation/pipeline";
import { startWordClick, stopWordClick } from "../words/click";
import { playVideoOnce } from "../player/controls";

const applyWordClickState = (): void => {
  if (shouldRunWordClick(isWordClickEnabled, isReplaceSubtitlesEnabled)) {
    startWordClick();
  } else {
    stopWordClick();
  }
};

export const loadInitialSettings = (): void => {
  safeStorageGet(
    [
      storageKeyWordClickEnabled,
      storageKeyAutoPauseEnabled,
      storageKeySelectedLanguage,
      storageKeyReplaceSubtitlesEnabled,
    ],
    (data) => {
      if (data[storageKeySelectedLanguage]) {
        setCurrentSelectedLanguage(data[storageKeySelectedLanguage] as string);
      } else {
        safeStorageSet({ [storageKeySelectedLanguage]: "en" });
        setCurrentSelectedLanguage("en");
      }
      setAutoPauseEnabled(data[storageKeyAutoPauseEnabled] !== false);
      setWordClickEnabled(data[storageKeyWordClickEnabled] !== false);
      setReplaceSubtitlesEnabled(
        resolveReplaceSubtitlesSetting(data[storageKeyReplaceSubtitlesEnabled])
      );
      log("settings", {
        currentSelectedLanguage,
        isAutoPauseEnabled,
        isWordClickEnabled,
        isReplaceSubtitlesEnabled,
      });
      if (shouldRunWordClick(isWordClickEnabled, isReplaceSubtitlesEnabled)) {
        startWordClick();
      }
    }
  );
};

export const registerSettingsStorageListener = (): void => {
  chrome.storage.onChanged.addListener((changes) => {
    if (storageKeySelectedLanguage in changes && changes[storageKeySelectedLanguage].newValue) {
      setCurrentSelectedLanguage(changes[storageKeySelectedLanguage].newValue as string);
      clearCueTranslationCache();
      setLastTranslatedText(undefined);
      if (isTranslationActive) {
        if (lastText) requestCueTranslation(lastText, cueTextTrack ? "texttrack" : "dom");
        else prefetchUpcomingCues();
      }
    }
    if (storageKeyAutoPauseEnabled in changes) {
      setAutoPauseEnabled(changes[storageKeyAutoPauseEnabled].newValue !== false);
      if (changes[storageKeyAutoPauseEnabled].newValue === false) {
        if (isPausedByWordHover) {
          playVideoOnce();
        }
        setPausedByWordHover(false);
      }
    }
    if (storageKeyWordClickEnabled in changes) {
      setWordClickEnabled(changes[storageKeyWordClickEnabled].newValue === true);
      applyWordClickState();
    }
    if (storageKeyReplaceSubtitlesEnabled in changes) {
      setReplaceSubtitlesEnabled(
        resolveReplaceSubtitlesSetting(changes[storageKeyReplaceSubtitlesEnabled].newValue)
      );
      applyWordClickState();
      // Re-render the current line in the new mode.
      const shown = getSubtitleOverlayElement()?.querySelector(".translated");
      if (isTranslationActive && shown && lastTranslatedText !== undefined) {
        addTranslatedSubtitle(lastTranslatedText);
      }
    }
  });
};
