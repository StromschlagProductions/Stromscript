export const storyPortraitUrl = new URL('../../assets/assistants/george-steven-original.webp', import.meta.url).href;

/** Original visual identifiers only; no chat, model dependency or document state. */
export function showStoryPortraits(heading: HTMLElement) {
  const figure = document.createElement('figure'); figure.className = 'story-portraits';
  figure.setAttribute('aria-label', 'GEORGE und STEVEN');
  const image = document.createElement('img'); image.src = storyPortraitUrl;
  image.alt = 'Originalporträts: GEORGE links und STEVEN rechts';
  image.width = 1344; image.height = 756; image.decoding = 'async';
  const names = document.createElement('figcaption');
  for (const name of ['GEORGE', 'STEVEN']) {
    const label = document.createElement('span'); label.textContent = name; names.append(label);
  }
  figure.append(image, names); heading.append(figure);
}
