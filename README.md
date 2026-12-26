# Aashu Bhaskar — Developer Portfolio

Personal portfolio website for **Aashu Bhaskar** (MCA student at NIT Warangal), built with clean semantic HTML5, modern CSS3, and modular ES Modules JavaScript. Zero build step required — designed for direct static hosting on GitHub Pages.

- **Portfolio:** https://aashu12883.github.io/My-Portfolio/
- **Custom Domain (`CNAME`):** https://aashubhaskarportfolio.com/
- **GitHub:** https://github.com/Aashu12883
- **Email:** aashubhaskar856@gmail.com

## Project Structure

```text
My-Portfolio/
├── index.html          # Semantic HTML5 markup, SEO & Open Graph metadata
├── CNAME               # GitHub Pages custom domain configuration
├── .nojekyll           # Disable Jekyll processing on GitHub Pages
├── css/
│   └── styles.css      # Design tokens, light/dark theme & responsive layout
├── js/
│   ├── config.js       # Central configuration (links, resume, form, counter)
│   ├── projects.js     # Verified project data sourced from GitHub repos
│   └── main.js         # Filtering, modals, theme toggle, form & visitor counter
└── assets/
    ├── favicon.svg
    ├── profile-hero.jpg
    └── profile-about.jpg
```

## Quick Configuration (`js/config.js`)

All user-specific integrations live in one file (`js/config.js`):

1. **LinkedIn Profile:** Set `owner.linkedinUrl` to your real LinkedIn URL. LinkedIn links remain hidden while empty so there are no broken links.
2. **Resume PDF:** Place your resume PDF in `assets/` (e.g., `assets/Aashu_Bhaskar_Resume.pdf`) and set `owner.resumeUrl: './assets/Aashu_Bhaskar_Resume.pdf'`. While empty, the Resume button opens a request-by-email modal instead of serving a placeholder download.
3. **Contact Form:**
   - Default provider uses **FormSubmit AJAX** (`https://formsubmit.co/ajax/aashubhaskar856@gmail.com`). Click the one-time activation email sent to your inbox after the very first submission.
   - To switch to **Formspree**, create a form at https://formspree.io and paste its ID into `contact.formspreeFormId`.
4. **Visitor Counter:** Uses the free, CORS-enabled **Abacus** counter API (`https://abacus.jasoncameron.dev`) with a 24-hour browser deduplication window so page refreshes read the live count without incrementing it repeatedly.

## Local Preview

Serve the directory over HTTP (required for ES modules):

```bash
npx serve .
# or
python -m http.server 8000
```

## Deploy to GitHub Pages

Commit and push changes to the `main` branch. GitHub Pages serves the static files directly with no build step needed.
