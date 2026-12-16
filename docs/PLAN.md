# Implementation plan and pre-build checks

1. Use the App Router for a statically generated page and metadata. Keep identity, editable asset paths, stack, links, process and project copy in one typed module. Render local font packages and QR SVG. Provide a neutral replaceable photo and a short downloadable profile from supplied facts.
2. Create a fixed, clipped viewport and a measured native scroll track. GSAP ScrollTrigger drives a reversible timeline in reel seconds. Ease the playhead toward input for smooth wheels. No second scroll engine. Run the initial curtain and greeting on elapsed time, interruptible by scrolling. Use CSS perspective for the two-sided planar badge and rotating deck. Keep one physical badge with an attached SVG cord. Use Motion for project detail transitions. Use Lucide for small symbols.
3. Split app shell, pass, project deck/dialog, sections, animation and config. Tailwind handles utility layout and CSS handles proportional sizing, textures, transforms and breakpoints. Target ink #211e1b, blue #182c78, ivory #f6f3ec, muted #625e58. Measure sizes relative to a centered 1.6 ratio stage. Start with Cormorant Garamond regular/italic, Great Vibes, DM Sans, Oswald and system mono. Compare actual glyph extents before settling.
4. Adapt tall displays to a stacked card and compact readable grid, two-column folders and narrower carousel. Keep native anchors, keyboard controls, accessible dialog focus return, readable alternatives to missing links and static reduced-motion states. No unconfirmed claims of availability or active contact links. Offer stack and education in an expanded profile.
5. Run a production server. Capture the sections using Playwright, compare to perspective-corrected stills, tune and retest. Check keyboard, scroll, hover, local asset failures, download, link behavior, console, overflow and six viewport sizes. Record a scroll pass. Preserve actual test outputs and distinguish test fixtures from live URLs.

## Cross-check before development

|Frame indices checked|Component and acceptance condition|
|---|---|
|008,025,035,070,090|Intro and hero. Panel clears upward, writing trails the greeting, right-side hanging card and both nav links visible.|
|108,124,137,153,183,224|Pass and profile. Two opposing swing peaks, scan line, six facts then a seal and working work link.|
|245,280,295,314,338,359,382|One exiting card, four distinct wrapped project stops in correct palette order with accessible details.|
|405,424,460|Four stepped tabbed folders in order. Header and group exit together.|
|485,491,496,520,560,591|Front drops and turns through its edge to contact, QR and download accessible. Underlined closing invitation stays in view.|

The count, order and transition intervals above cover every sequence in the sheets. Primary risks are longer name and role, readability of small details, edge-on backface rendering, hidden focus targets, and scroll distance between usable stops. Fit the role on one line when possible and split on narrow screens. Validate those cases separately.

## Personalization update

The subsequent résumé and photo supersede the placeholder data in this initial plan. The revised build supports five case studies, full-card and touch access, résumé download from the hero and contact views, email, telephone, vCard export, social profiles and a LinkedIn QR. The final timing and tests are documented in QA.md.
