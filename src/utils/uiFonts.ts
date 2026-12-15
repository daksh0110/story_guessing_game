const UI_FONT_SPECS = [
  '400 16px "Plus Jakarta Sans"',
  '700 16px "Plus Jakarta Sans"',
  '700 16px "Fredoka"',
  '700 16px "Geist Mono"',
];

export async function waitForUiFonts(): Promise<void> {
  await Promise.all(UI_FONT_SPECS.map((font) => document.fonts.load(font)));
}
