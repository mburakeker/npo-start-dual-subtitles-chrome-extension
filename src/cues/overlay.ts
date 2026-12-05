import { replaceSubtitleStyleId, subtitleOverlaySelector, translatedSubtitleColor } from "../player/constants";
import { logWarn } from "../shared/log";
import { currentSelectedLanguage, isReplaceSubtitlesEnabled } from "../settings/state";
import { getSubtitleOverlayElement } from "./text";

const replaceClass = "npo-dual-replace";

export const addTranslatedSubtitle = (subtitle: string): void => {
  const subtitleParentElement = getSubtitleOverlayElement();
  if (!subtitleParentElement) {
    logWarn("cannot insert translation, overlay missing");
    return;
  }

  removeTranslatedSubtitles();
  if (isReplaceSubtitlesEnabled) injectReplaceStyles();
  const newSpan = isReplaceSubtitlesEnabled
    ? createReplacementSpan(subtitle)
    : createTranslatedSpan(subtitle);
  subtitleParentElement.insertBefore(newSpan, subtitleParentElement.firstChild);
};

export const removeTranslatedSubtitles = (): void => {
  getSubtitleOverlayElement()
    ?.querySelectorAll(".translated")
    .forEach((el) => el.remove());
};

/**
 * While a replacement translation is present, hide NPO's own (Dutch) lines.
 * Without a translation (not ready yet) the Dutch stays visible.
 */
const injectReplaceStyles = (): void => {
  if (document.getElementById(replaceSubtitleStyleId)) return;
  const style = document.createElement("style");
  style.id = replaceSubtitleStyleId;
  style.textContent = `${subtitleOverlaySelector}:has(> .translated.${replaceClass}) > :not(.translated) { display: none !important; }`;
  (document.head || document.documentElement).appendChild(style);
};

/** Translation styled as a native NPO subtitle line, in the Dutch line's place. */
const createReplacementSpan = (subtitle: string): HTMLElement => {
  const newSpan = document.createElement("span");
  newSpan.innerText = subtitle;
  newSpan.classList.add("translated", replaceClass, "npoplayer-subtitle-line");
  newSpan.style.whiteSpace = "normal";
  newSpan.style.textAlign = "center";
  newSpan.setAttribute("lang", `${currentSelectedLanguage}-x-mtfrom-nl`);
  return newSpan;
};

/** Dual mode: translation in a box above the Dutch line. */
const createTranslatedSpan = (subtitle: string): HTMLElement => {
  const newSpan = document.createElement("span");
  newSpan.innerText = subtitle;
  newSpan.classList.add("translated", "npoplayer-subtitle-line");
  newSpan.style.position = "absolute";
  newSpan.style.left = "50%";
  newSpan.style.bottom = "100%";
  newSpan.style.transform = "translateX(-50%)";
  newSpan.style.marginBottom = "0.35em";
  newSpan.style.whiteSpace = "normal";
  newSpan.style.maxWidth = "90vw";
  newSpan.style.textAlign = "center";
  newSpan.style.color = translatedSubtitleColor;
  newSpan.style.backgroundColor = "black";
  newSpan.setAttribute("lang", `${currentSelectedLanguage}-x-mtfrom-nl`);
  return newSpan;
};
