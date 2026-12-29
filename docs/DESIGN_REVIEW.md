# UI and documentation review — v1.6

## Design decisions
- Separate operational navigation from reference content: six operator pages remain available, while documentation is an independent view and lightweight standalone page.
- Stronger visual hierarchy: white application header, navy sidebar, consistent card spacing, larger 3D viewport, compact status and product panels, aligned secondary cards.
- Design tokens for spacing, colors, typography and focus styles replace accumulated CSS overrides. Color is supported by text labels; synthetic, real, warning and quality outcomes remain distinct.
- Barcode remains the primary operator action. Autoplay, date, speed and scrubbing remain synchronized. Flow buttons preserve focus instead of being recreated every frame.
- Keyboard-activated table records, skip navigation, current-page state, focus outlines, search dismissal, mobile scrolling tables, reduced-motion autoplay preference.
- Documentation is built from metadata and the same content template, but standalone HTML includes no raw replay or Three.js scene. Direct links, a table of contents and copyable local setup commands support GitHub Pages and local deployment.
- Provenance and metrics are explicit: recorded sensor snapshots, inferred circuits, simulated telemetry, quality rules, temporal model evaluation and verified agent recommendations are distinguished.

## Verification
Python unit and API tests include source preservation, chronology, resource exclusion, quality checks, documentation metadata and standalone page routing. Actual browser smoke tests cover desktop/mobile widths, autoplay, language switching, barcode cross-date search, operational tabs, documentation navigation and direct links. This is not a full WCAG certification or a live production deployment.
