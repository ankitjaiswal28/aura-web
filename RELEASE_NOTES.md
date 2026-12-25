### Version: 0.2.0
**Release Date: [25/12/2026]**

**New Feature - Opening and Home Screen:**

**A) Option to See AURA Start Up:**

1. The dashboard opens with a full-screen animation with sound.
2. The scene stays as the home screen, with a greeting, the date, the time and a small online or offline icon.
3. The animation stays still when "reduce motion" is turned on.


**Enhancement - Security:**

1. **Updated Web Framework:**
   a) Next.js was updated to 16.4.5 to fix known security problems.


**Known Limitations:**

1. Voice and chat are available in the mobile app only.
2. A browser may block the sound until you click or press a key.
3. That first click can play the opening again.

We believe this release gives AURA the same look on the web as on the phone.

### Version: 0.1.0
**Release Date: [24/12/2026]**

**New Feature - AURA Web Dashboard:**

**A) Option to Open AURA in a Web Browser:**

1. Users can now open the AURA web dashboard, the first screen of the personal AI assistant on the web.
2. The homepage shows the AURA name with the line "Personal AI Assistant — Web Dashboard".
3. This first release is the foundation for later features. It has no assistant features yet.


**New Feature - Backend Connection Status:**

**B) Option to Check Whether the Backend Is Connected:**

1. The homepage now checks the backend as soon as it opens and shows "Checking backend…" while it waits.
2. When the backend responds, the page shows "Backend connected".
3. When the backend cannot be reached, the page shows the address it tried and how to start the backend.
4. A "Retry" button lets users check again without reloading the page.


**Enhancement - Homepage Accessibility:**

1. **Status Updates and Controls:**
   a) Screen readers announce every change in the connection status.
   b) The "Retry" button shows a clear outline when selected with the keyboard.
   c) The button's colour transition is turned off for users who prefer reduced motion.


**Enhancement - Setup and Reliability:**

1. **Easier Setup:**
   a) Scripts are now included to set up and run the dashboard for development and production.
   b) The backend address can be changed with the `NEXT_PUBLIC_API_URL` setting. The default is `http://localhost:11023`.

2. **Timeouts to Prevent Hanging:**
   a) Requests to the backend now stop after 5 seconds, so the page does not wait forever.


We believe this release gives AURA a dependable starting point on the web. Users can see at a glance whether the dashboard is connected, and later releases will add features on top of it.
