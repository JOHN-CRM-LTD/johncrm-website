/** Presentation hints from a public widget, never an identity or link destination. */
export function readWebchatAppearance(fragment: string) {
  const params = new URLSearchParams(fragment.length <= 1024 ? fragment.slice(1) : '');
  const title = params.get('title')?.trim() ?? '';
  const hex = params.get('color') ?? '';
  const color = /^#[\da-f]{6}$/i.test(hex) ? hex : '#102a32';
  const [red, green, blue] = [1, 3, 5].map(index => {
    const channel = parseInt(color.slice(index, index + 2), 16) / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  const luminance = red * .2126 + green * .7152 + blue * .0722;
  // Only a short plain label in the illustrative conversation. Reject links,
  // control characters, malformed escapes and bidirectional overrides.
  return {
    title: title.length <= 80 && !/[\p{Cc}\p{Bidi_Control}<>@/\\%\uFFFD]|www\.|\w\.\w/iu.test(title)
      ? title || 'JOHN AI' : 'JOHN AI',
    color,
    icon: luminance > .22 ? '#102128' : '#fff',
  };
}
