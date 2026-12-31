import { readFileSync } from 'node:fs';

const indexHtml = readFileSync('index.html', 'utf8');
const appCss = readFileSync('src/ui/styles/app.css', 'utf8');

function cssRule(selector: string): string {
  const match = new RegExp(`(^|\\n)${selector.replace(/[.*]/g, '\\$&')} \\{([^}]*)\\}`).exec(
    appCss,
  );
  return match?.[2] ?? '';
}

// iOS 26 and later blur the top of an installed web app unless the status bar is reserved and a
// fixed, opaque, full-width element covers the top edge. These checks guard that setup.
describe('app shell for iOS Home Screen apps', () => {
  it('does not draw under the status bar with black-translucent', () => {
    expect(indexHtml).not.toContain('black-translucent');
  });

  it('keeps every screen in a fixed, opaque frame', () => {
    const screen = cssRule('.screen');

    expect(screen).toMatch(/position: fixed;/);
    expect(screen).toMatch(/inset: 0;/);
    expect(screen).toMatch(/background: var\(--bg\);/);
  });

  it('stops the page from stretching when dragged', () => {
    expect(cssRule('html')).toMatch(/overscroll-behavior: none;/);
  });
});
