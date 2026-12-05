const { userAgent = '', userAgentData, maxTouchPoints = 0 } = navigator;
const platform = userAgentData?.platform ?? '';
const appleDesktop = /^(macos|macintel)$/i.test(platform) || /Macintosh/.test(userAgent);
let automatic = 'classic';

if (/iPhone|iPad|iPod/.test(userAgent) || /^iOS$/i.test(platform) || (appleDesktop && maxTouchPoints > 1)) {
  automatic = 'ios';
} else if (/CrOS/.test(userAgent) || /^Chrome OS$/i.test(platform)) {
  automatic = 'classic';
} else if (/Android/i.test(platform) || /Android/.test(userAgent)) {
  automatic = 'material';
} else if (appleDesktop) {
  automatic = 'macos';
} else if (/^Windows$/i.test(platform) || /Windows NT/.test(userAgent)) {
  automatic = 'fluent';
} else if (/^Linux$/i.test(platform) || /Linux|X11/.test(userAgent)) {
  automatic = 'gnome';
}

let preference;
try {
  preference = localStorage.getItem(preferenceKey);
} catch {
  // 隐私模式下仍可使用设备主题。
}

const root = document.documentElement;
root.dataset.autoPlatform = automatic;
root.dataset.platformPreference = themes.includes(preference) ? preference : '';
root.dataset.platformTheme = root.dataset.platformPreference || automatic;
root.dataset.colorMode = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
