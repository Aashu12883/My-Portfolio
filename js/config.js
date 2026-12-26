/**
 * Portfolio Configuration
 * Central place to configure links, resume PDF, contact form provider,
 * and persistent visitor counter settings.
 */
export const PORTFOLIO_CONFIG = {
  owner: {
    name: 'Aashu Bhaskar',
    email: 'aashubhaskar856@gmail.com',
    githubUrl: 'https://github.com/Aashu12883',
    // Add your LinkedIn profile URL here when ready (e.g. 'https://www.linkedin.com/in/your-handle/')
    // When empty, LinkedIn links are hidden cleanly so there are no broken links.
    linkedinUrl: 'https://www.linkedin.com/in/aashu-bhaskar75',
    // Place your real resume PDF in ./assets/ (e.g. './assets/Aashu_Bhaskar_Resume.pdf')
    // and set the path below. Leave empty to avoid serving a fake/placeholder download.
    resumeUrl: './assets/Aashu_Bhaskar_Resume.pdf',
    resumeFileName: 'Aashu_Bhaskar_Resume.pdf',
  },

  /**
   * Contact Form Delivery (Static Hosting Compatible)
   *
   * Option A (Recommended for zero-signup setup): 'formsubmit'
   *   Uses https://formsubmit.co/ajax/<email>. No API key needed.
   *   Requires clicking a ONE-TIME activation email sent to aashubhaskar856@gmail.com
   *   on the very first submission.
   *
   * Option B (Preferred for production privacy & dashboard): 'formspree'
   *   Create a free form at https://formspree.io, copy your Form ID (e.g. 'xyzabcde'),
   *   and paste it into `formspreeFormId`. The app will automatically use Formspree.
   */
  contact: {
    formspreeFormId: '',
    formsubmitEndpoint: 'https://formsubmit.co/ajax/aashubhaskar856@gmail.com',
    minFillTimeMs: 2500, // Basic bot check: reject submissions faster than 2.5s
    duplicateCooldownMs: 60000, // Prevent accidental duplicate sends within 60s
  },

  /**
   * Persistent Visitor Counter (Abacus - Free CORS-enabled REST Counter API)
   * Docs: https://abacus.jasoncameron.dev
   *
   * Refreshes within `dedupeWindowMs` read the live count via GET /get/...
   * instead of incrementing again via GET /hit/...
   */
  visitorCounter: {
    baseUrl: 'https://abacus.jasoncameron.dev',
    namespace: 'aashu12883.github.io',
    key: 'my-portfolio-visits',
    dedupeWindowMs: 24 * 60 * 60 * 1000, // 24 hours per browser
    storageKey: 'portfolio_last_visit_ts',
    sessionKey: 'portfolio_session_counted',
  },
};
