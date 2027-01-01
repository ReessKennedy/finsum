# Report color themes

The yearly reports share the custom properties at the top of `assets/css/style.css`. Common roles include `--page-background`, `--surface`, `--text-primary`, `--accent`, `--positive`, and `--negative`. The `--growth-series-*`, `--chart-*`, and `--heatmap-*` properties also color the SVG charts. `--logo-filter`, `--checkmark-image`, and `--indeterminate-image` control the logo and checkbox marks. The `--tone-*` properties preserve the detailed shades used by the existing component rules.

Light uses the default palette. Dark uses the variable-based component rules in `assets/css/dark.css`; Mike Mode reuses those rules and overrides their palette on `.mike-theme`. Mike Mode defines its terminal colors as `--terminal-*` variables in `assets/css/dark.css`, which feed the report and chart colors. Cards and Divider remain independent layout choices. The selected color and layout are saved separately in local storage.

To add another palette, define its variable overrides on a body class, add an option in `setupThemeSettings()` in `assets/js/groups.js`, and toggle the class there. A dark palette can reuse the dark component rules, as Mike Mode does. Check the table, all chart views, both layouts, keyboard focus states, and text contrast when introducing a scheme.
