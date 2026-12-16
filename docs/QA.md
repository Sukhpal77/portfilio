# Personalized build verification

## Revision

The first edition allowed only the small center button to open project details. Adjacent cards displayed the same action but were inert. The new deck activates visible cards and keeps hidden faces inert. A click on the heading, body, button or visible preview opens that project. The modal stays open while browsing. The carousel and modal have separate Previous and Next controls. Chevrons, dots, direct links and keyboard navigation are supported.

The web app and standalone HTML use the supplied portrait and résumé. SHA-256 hashes for the source files are identical to the uploads. During browser review the downloaded PDFs from both versions matched the uploaded bytes at widths of 360, 390 and 1440. The résumé file retains its original download name. The portrait is framed with CSS. The contact email wraps at the @ sign on narrow displays.

## Tests

The final run is recorded in verified/playwright.txt and verified/results.json. The type check, build and lint logs are included in the same folder. The offline smoke log gives the expected second project after Next, download filename and file-equality result for each width.

- Playwright checks nine stops at 1920 × 1080, 1440 × 900, 1366 × 768, 768 × 1024, 390 × 844 and 360 × 800. The 54 PNG baselines cover the intro destination, profile, five projects, process and contact. The suite checks selected overlap, overflow, image loads and browser errors. Side previews intentionally extend past the viewport.
- Browser tests exercise direct navigation, arrow keys, browser history, modal focus, opening every project by touch with animation enabled, tapping side previews, detail paging, copy email, telephone and email URLs, contact export, social popup targets and the PDF. Profile navigation is intercepted to check URLs without relying on an external login or network. No calls were placed or messages sent.
- Axe checks WCAG 2.0 and 2.1 A and AA rules at all nine desktop stops. Automated accessibility checks do not constitute certification. The suite uses Linux Chromium, including mobile emulation. Physical devices and other browser engines were not tested.
- The revised process describes scope, user flows, APIs, AI integration, tests and deployment. Skills + uses the résumé for employment, qualifications, professional recognition and technology details. Project-specific repositories, screenshots and public demos were not supplied. Active project details offer an email action instead of placeholder URLs. The QR links to LinkedIn and the vCard contains contact information.

## Motion and comparison

The 19.75-second H.264 capture contains 474 frames at 24 fps and 1120 × 700. Playwright advances a controlled clock and scrolls the real production build to the observed cue points. It is a repeatable demonstration, not a live frame-rate benchmark. Real input speed varies. The scan reaches 40% near 6.08 s. The badge exits before the project orbit. Five projects now occupy the 10.50–12.73 s window originally used for four. Process folders appear around 14 s. The badge crosses its edge near 16.38 s and settles into the final contact view.

The PDF compares perspective-corrected footage with implemented views. The approved screenshot baselines test internal consistency. They do not measure a pixel match to the camera image. Type, asset framing, shadows and perspective remain estimates. The portrait layout, detail dialogs and expanded contact options were adapted for this version. The original analysis and planning documents describe the initial design target.
