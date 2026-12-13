# THE BEYOND VISUALS. Website

*Beyond ordinary. Beyond visuals.*

A multi-page creative agency website made with plain HTML, CSS and JavaScript.
There is nothing to install or build. No animation library is used.

## Before you publish (checklist)
- [ ] Put your email and social links in `js/config.js`
- [ ] Also replace `youremail@example.com`, `yourusername` and `910000000000` in the HTML files (fallback values)
- [ ] Connect the contact form (see below)
- [ ] Replace demo projects, videos and images
- [ ] Replace the sample testimonials, or delete that section
- [ ] Check the FAQ answers and "Software & Tools" list match how you really work

## Folder structure
```
the-beyond-visuals/
  index.html              Homepage
  work.html               Full portfolio
  services.html           Detailed services
  about.html              About the studio
  contact.html            Enquiry form
  project-template.html   Case study page (filled from projects-data.js)
  css/style.css           Design and brand colours
  css/animations.css      Motion
  css/responsive.css      Tablet and mobile layouts
  js/config.js            Email, social links, Formspree address
  js/projects-data.js     Portfolio projects
  js/portfolio.js         Gallery, filters, case study
  js/main.js              Menu, showreel, FAQ, scroll features
  js/animations.js        Reveals, headline, parallax, cursor
  js/contact.js           Form behaviour
  assets/images/          Showreel poster, About artwork, social share image
  assets/thumbnails/      Project images
  assets/videos/          Showreel and hover previews
  assets/icons/           App icon
  assets/original/        Images kept from your previous website (not used)
  favicon.svg
```

## Open in VS Code and run with Live Server
1. Extract the ZIP (right-click, "Extract All").
2. In VS Code choose **File > Open Folder** and select `the-beyond-visuals`.
3. Open Extensions, search **Live Server** (by Ritwick Dey) and install it.
4. Right-click `index.html` and choose **Open with Live Server**.

## Replace images
Easiest way: save your image with the same name as the placeholder (for example `assets/images/about-1.webp`).
To use a different name or type (JPG, PNG), change the `src="..."` in the HTML, or `image` in `js/projects-data.js`.
Use lowercase names without spaces. Aim for under 300 KB per image, about 1600 px wide at most.

## Add videos
- **Showreel:** replace `assets/videos/showreel.mp4` and `assets/images/showreel-poster.webp`.
  The player has no volume control and the placeholder is silent. Your film's sound plays when a visitor presses Play,
  but the small hero preview is always muted.
- Change the text "Demo placeholder · no sound" and "SHOWREEL PLACEHOLDER" in `index.html`.
- **Hover previews:** short muted MP4 clips (H.264, 3 to 6 seconds, under 2 MB), set as `video` on a project.
- Only use footage and music you own or have permission to use.

## Add or edit portfolio projects
Open `js/projects-data.js`. Each demo line creates one project. For a real project, add an object to `window.PROJECTS`:
```js
{ id: "my-project", category: "branding", title: "My Project", summary: "One sentence.",
  demo: false, image: "assets/thumbnails/my-project.jpg", width: 1200, height: 900, video: "",
  services: "Logo design", tools: "Illustrator", year: "2026",
  brief: "...", approach: "...", outcome: "...", gallery: ["assets/images/extra-1.jpg"] },
```
- `id` must be unique, with no spaces.
- Categories: branding, graphic, social, video, reels, youtube, thumbnail, motion.
- Its case study page is `project-template.html?project=my-project`.
- The homepage shows the first 8 projects. Change `data-limit` in `index.html` to show more.
- Delete a project by deleting its line. When all are real, remove the "demo placeholders" notes in `index.html` and `work.html`.

## Edit services and other text
Service cards are in `index.html` (search `class="services"`). Details are in `services.html` (search the service name).
The navigation, footer, FAQ, process and other shared sections are repeated in several HTML files, so use
**Edit > Replace in Files** in VS Code (Ctrl+Shift+H) to update them together.
The service list in the contact form is in `index.html` and `contact.html`.

## Social media links and email
Edit `js/config.js`; it updates every page. WhatsApp format: `https://wa.me/` + country code + number, digits only.

## Connect the contact form
Right now the form checks the fields, then opens the visitor's email app with the message filled in.
Nothing is sent until they press send there. A "Copy my message" button is offered as a backup.

To receive submissions directly:
1. Create an account at https://formspree.io and create a new form.
2. Copy its address, which looks like `https://formspree.io/f/abcdwxyz`.
3. Paste it into `formspree: ""` in `js/config.js`.
4. Publish or run the site, send a test enquiry and confirm it arrives. Follow any verification email from Formspree.

Check Formspree's current free plan limits. Consider adding a privacy notice, since the form collects personal details.

## Change brand colours
Edit the variables at the top of `css/style.css`. Some soft glows use the same blue written as `rgba(53,109,255,...)`;
replace those too if you change `--blue`. Placeholder images and videos keep their original colours.

## Fonts
Space Grotesk and Sora load from Google Fonts. Offline, a system font is used.

## Publish the website
**Netlify:** sign in at netlify.com and drag the `the-beyond-visuals` folder onto the manual deploy area.

**GitHub Pages:** create a public repository, upload the *contents* of this folder, then go to
**Settings > Pages > Deploy from a branch > main / (root)**.

**Any web host:** upload the contents into the public folder (often `public_html`).

After publishing, set each page's `og:image` to the full web address of `assets/images/og-cover.jpg`.
