import '@fluentui/web-components/button.js';
import { setTheme } from '@fluentui/web-components/theme/set-theme.js';
import { webDarkTheme, webLightTheme } from '@fluentui/tokens';

export const appearanceButton = {
  tag: 'fluent-button',
  attributes: { appearance: 'subtle', size: 'medium', role: 'button' },
  setColorMode(button: HTMLElement, mode: string | undefined) {
    setTheme(mode === 'dark' ? webDarkTheme : webLightTheme, button);
  },
};
