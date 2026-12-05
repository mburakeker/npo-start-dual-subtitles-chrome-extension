export let currentSelectedLanguage = "en";
export let isAutoPauseEnabled = true;
export let isWordClickEnabled = true;

export const setCurrentSelectedLanguage = (lang: string): void => {
  currentSelectedLanguage = lang;
};

export const setAutoPauseEnabled = (value: boolean): void => {
  isAutoPauseEnabled = value;
};

export const setWordClickEnabled = (value: boolean): void => {
  isWordClickEnabled = value;
};

/** Show only the translation, in place of the Dutch subtitle line. */
export let isReplaceSubtitlesEnabled = false;

export const setReplaceSubtitlesEnabled = (value: boolean): void => {
  isReplaceSubtitlesEnabled = value;
};

/** Stored value -> setting; replace mode is off unless explicitly turned on. */
export const resolveReplaceSubtitlesSetting = (stored: unknown): boolean => stored === true;

/** Word click / hover pause only work on visible Dutch words, so not in replace mode. */
export const shouldRunWordClick = (wordClickEnabled: boolean, replaceEnabled: boolean): boolean =>
  wordClickEnabled && !replaceEnabled;
