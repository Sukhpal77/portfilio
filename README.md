# Sukhpal Singh · Portfolio

The standalone **Sukhpal-Portfolio.html** is a fully bundled local snapshot. Download it and open it in a browser with JavaScript enabled. No internet connection is needed for the site, photo, résumé or contact file. External profiles, emails and phone calls require the relevant connection or app.

## Run and deploy

Use Node.js 22 or 24 and npm in this directory. The verified environment used Node 24.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production build, run the following commands.

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
npm start
```

The preview command writes the offline HTML after a successful production build. Serve the portfolio directory with a Next.js host such as Vercel, or run npm start behind HTTPS on a Node host. Only deploy this project, keeping QA materials and reference captures outside the public directory. Do not publish the entire ZIP. Every displayed contact value and the downloadable PDF will be publicly accessible if the site is published. No services, API secrets, form processor or database are required.

## Navigate

Scroll, use the hero navigation, or use arrow and Page keys to advance between stops. Home and End jump to the first and last stop. Direct links include /#about, /#work, /#project-4, /#process and /#contact. Reduced motion skips the opening sequence and switches directly between resting states.

Click or tap the front project or either side preview to read the feature list and tools. The dots and arrows below the cards rotate the carousel. Inside a project use Previous, Next or the horizontal arrow keys to browse. Escape, the close button or tapping the backdrop dismisses the panel. The GitHub profile link opens the main profile, while Open project appears only when a project URL is provided. Skills + opens professional experience, skills, education and recognition. The identity seal is a visual element from the reference.

The header and contact pass both offer résumé downloads. The pass also provides a mail link, copy button, telephone link, social profiles and a Save contact download in vCard format. The QR opens LinkedIn. The contact page has no backend form. Drafts and calls require a configured handler. Clipboard access may require HTTPS or permission. If blocked, the email text is selected for manual copying.

## Edit content

Use **lib/profile.json** as the content source.

- Update contact fields, role, copy, qualifications, skills, employer, project features and process steps there. The first word of the name becomes the signature.
- The supplied image is public/sukhpal.webp. Adjust the visible crop under .portrait img in app/globals.css. The original image remains intact.
- The uploaded résumé is public/Sukhpal-Singh.pdf. The browser's download name is resumeName. Replace the file separately when résumé details change.
- Set project image to a local path like /athena.webp and url to a confirmed external project URL. Both are optional. The current profiles do not include public project-specific URLs or screenshots. The cards open internal details.
- Leave website empty to use LinkedIn for the QR. Set it to the new live URL after deployment to point the QR there. This avoids linking the new site back to the previous portfolio.
- After edits rebuild and rerun the preview command. If changing project count, update the QA stop list and recording times.

## Structure and tests

The App Router shell, fonts, Tailwind and CSS are in app. The profile, project and contact components live in components. The data helpers and GSAP ScrollTrigger choreography are in lib. The card uses CSS perspective, a curved SVG tether and a continuous scroll timeline. Motion handles dialogs. The new carousel has five faces in the original four-card time range.

```sh
npx playwright install chromium
npm test
```

Run tests after building. Playwright starts the production server on 127.0.0.1 port 3101. Set CHROMIUM_PATH to a local Chromium executable if needed. The screenshot baselines under tests/baselines use headless Chromium on Linux. Different font rasterizers or browser versions may affect comparisons. Review intentional changes before updating the baselines with npm test -- --update-snapshots.

For a new recording, run npm run start -- -H 127.0.0.1 -p 3101 followed by node tests/record.mjs in another terminal with FFmpeg available. The timed capture uses a controlled Playwright clock to compare against the reference. See docs for the original reel analysis, plan and verification notes.
