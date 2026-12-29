# VEN-ART browser acceptance matrix
This is a manual acceptance plan, not proof that the visual tests ran.
Devices: 320, 375, 768, 1280 CSS pixels; zoom 100%, 200%; reduced motion and forced colors.
For each width: inspect all six tier cards, ensure no horizontal clipping, visible labels, 44px minimum interactive controls when controls exist, no contrast loss, and decorative SVG never covers text.
For member screens, ornament density may be high around hero and tier badges, but never on transaction amounts, receipts, identity verification, or safety notices.
Capture dated screenshots and record browser/OS, pass/fail, reviewer, commit SHA. No production merge before acceptance.
