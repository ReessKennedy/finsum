# Report color themes

The yearly reports share the custom properties at the top of `assets/style.css`. Common roles have names such as `--page-background`, `--surface`, `--text-primary`, `--accent`, and `--chart-positive`. The `--growth-series-*`, `--chart-*`, and `--heatmap-*` properties control chart colors, including the SVG charts. The remaining `--tone-*` properties preserve the existing detailed shades and can be overridden individually.

To experiment with another palette, add a class to the report body and override the desired properties on that class. Add an option and class selection in `setupThemeSettings()` in `assets/groups.js` to make it selectable and persistent. The Cards and Divider layouts are independent of the color choice.

The current dark theme still has component-specific rules in `assets/dark.css` and a few in `assets/style.css`; these reference palette properties, but are enabled only for the existing dark theme. A new palette starts from the light component rules unless it adds its own overrides. The logo's dark-mode filter and checkbox SVG marks are also separate from the palette. Check the table, all chart views, both layouts, focus states, and text contrast when introducing a new color scheme.
