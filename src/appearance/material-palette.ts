import { Hct, SchemeTonalSpot, hexFromArgb } from '@material/material-color-utilities';

export const materialPalette = (['light', 'dark'] as const).map((mode) => {
  const scheme = new SchemeTonalSpot(Hct.fromInt(0xff3b82f6), mode === 'dark', 0);
  const colors = {
    primary: scheme.primary,
    'on-primary': scheme.onPrimary,
    'primary-container': scheme.primaryContainer,
    'on-primary-container': scheme.onPrimaryContainer,
    'secondary-container': scheme.secondaryContainer,
    'on-secondary-container': scheme.onSecondaryContainer,
    surface: scheme.surface,
    'surface-container': scheme.surfaceContainer,
    'surface-container-high': scheme.surfaceContainerHigh,
    'on-surface': scheme.onSurface,
    'on-surface-variant': scheme.onSurfaceVariant,
    'outline-variant': scheme.outlineVariant,
  };
  const variables = Object.entries(colors).map(([role, argb]) => {
    const color = hexFromArgb(argb);
    return `--material-${role}:${color};--md-sys-color-${role}:${color};`;
  }).join('');
  return `html[data-platform-theme="material"][data-color-mode="${mode}"]{${variables}}`;
}).join('\n');
