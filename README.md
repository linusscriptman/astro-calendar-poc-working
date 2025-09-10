# Astro & Google Sheets Calendar CMS

A proof-of-concept project demonstrating how to use a Google Sheet as a user-friendly Content Management System (CMS) for a calendar displayed on a modern, static website built with [Astro.js](https://astro.build/).

This project is designed to be a robust starting point for developers who need to provide a simple, free, and intuitive content management experience for non-technical clients.

## About The Project

The core challenge this project solves is allowing a client to manage a schedule of events (like a cycling club's rides) without needing access to a complex, traditional CMS or requiring a developer to update a code file.

By using a Google Sheet with separate tabs for each event type, the client gets a familiar, spreadsheet-based interface. The Astro website fetches this data at build time, ensuring the final product is a highly performant and secure static site.

### Built With

*   [**Astro**](https://astro.build/) - The web framework for building fast, content-driven websites.
*   [**FullCalendar.js**](https://fullcalendar.io/) - A powerful and themeable JavaScript library for rendering interactive calendars.
*   [**Google Sheets API (gviz)**](https://developers.google.com/chart/interactive/docs/querylanguage) - The undocumented "visualization" API used for fetching public sheet data as JSON.
*   [**Node.js**](https://nodejs.org/) - Used for a one-time data migration script.

## Technical Architecture

The system is designed around Astro's static-site generation model. The data flow is unidirectional and happens primarily at **build time**.

```mermaid
graph TD
    subgraph Client/Content Editor
        A[Google Sheet with multiple tabs]
    end

    subgraph Build Process (Server-Side)
        B[Astro Build Command: `npm run build`] --> C{getCalendarEvents()};
        A -- Fetches via gviz API --> C;
        C -- Sanitizes & formats data --> D[Clean JSON Array];
        D -- Injected via data attribute --> E[Static HTML Page Generated];
    end

    subgraph User's Browser (Client-Side)
        F[Browser requests page] --> E;
        E -- Loads page --> G[calendar-init.js runs];
        G -- Reads data attribute --> H[FullCalendar renders events];
    end

    style A fill:#4CAF50,stroke:#333,stroke-width:2px,color:#fff
    style E fill:#FFC107,stroke:#333,stroke-width:2px
    style H fill:#2196F3,stroke:#333,stroke-width:2px,color:#fff
```

**Build-Time Flow (on the server):**
1.  A developer runs the `npm run build` (or `npm run dev`) command.
2.  Astro executes the server-side script (frontmatter) in `src/pages/index.astro`.
3.  The `getCalendarEvents()` function is called, which concurrently fetches data from each configured tab in the public Google Sheet.
4.  The raw data is processed:
    *   Newline characters are removed to prevent JSON parsing errors.
    *   Google's non-standard `Date(...)` format is converted into a standard ISO 8601 string (`YYYY-MM-DDTHH:MM:SS`).
5.  The cleaned and formatted data from all sheets is merged into a single array.
6.  Astro renders the final HTML, stringifying this array and placing it into the `data-events` attribute of a `<div>` element.

**Run-Time Flow (in the user's browser):**
1.  The user's browser requests and receives the pre-built, static HTML page.
2.  The browser loads the FullCalendar CSS from a public CDN specified in a `<link>` tag.
3.  The `calendar-init.js` script is executed.
4.  The script finds the `<div>` holding the data, reads the `data-events` attribute, and parses the JSON string back into a JavaScript array.
5.  It initializes FullCalendar, passing it the event array, which then renders the complete calendar on the page.

---

## Getting Started

Follow these steps to get a local copy up and running.

### Prerequisites

*   Node.js (v18 or higher)
*   npm (comes with Node.js)
*   A Google Account

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/astro-calendar-poc.git
    cd astro-calendar-poc
    ```

2.  **Install NPM packages:**
    ```bash
    npm install
    ```

3.  **Set up the Google Sheet CMS:**
    *   Follow the steps in the project's developer guide to create a Google Sheet with separate tabs for each event type (`Social`, `Beginner Rides`, etc.).
    *   Populate the sheet with your initial data. The `data-migration` script detailed in the guide is recommended for this.
    *   Publish the sheet to the web ("Anyone with the link can view").
    *   Collect your main **`SPREADSHEET_ID`** and the unique **`gid`** for each tab.

4.  **Configure Environment Variables:**
    *   Create a new file in the root of the project named `.env`.
    *   Add your Google Sheet IDs to this file. This keeps your secret IDs out of the main codebase.
    ```env
    # .env file
    PUBLIC_SPREADSHEET_ID="YOUR_MAIN_SPREADSHEET_ID"
    PUBLIC_SOCIAL_SHEET_GID="YOUR_SOCIAL_TAB_GID"
    PUBLIC_BEGINNER_SHEET_GID="YOUR_BEGINNER_RIDE_TAB_GID"
    PUBLIC_REGULAR_SHEET_GID="YOUR_REGULAR_RIDE_GID"
    PUBLIC_LONGER_SHEET_GID="YOUR_LONGER_RIDE_GID"
    ```
    *   **Note:** In Astro, environment variables must be prefixed with `PUBLIC_` to be accessible on the client if needed. While we only use these at build time, it's good practice.

5.  **Update the Data Loader to Use Environment Variables:**
    *   Open `src/lib/g-sheet-data-loader.js`.
    *   Modify the configuration section to read from `import.meta.env` instead of hardcoding the values.
    ```javascript
    // src/lib/g-sheet-data-loader.js

    // --- CONFIGURATION ---
    const SPREADSHEET_ID = import.meta.env.PUBLIC_SPREADSHEET_ID;
    const sheetConfigs = [
        { eventType: 'Social', gid: import.meta.env.PUBLIC_SOCIAL_SHEET_GID },
        { eventType: 'Beginner Ride', gid: import.meta.env.PUBLIC_BEGINNER_SHEET_GID },
        { eventType: 'Regular Ride', gid: import.meta.env.PUBLIC_REGULAR_SHEET_GID },
        { eventType: 'Longer Ride', gid: import.meta.env.PUBLIC_LONGER_SHEET_GID },
    ];
    // --- END CONFIGURATION ---
    ```

6.  **Run the development server:**
    ```bash
    npm run dev
    ```
    Open [http://localhost:4321](http://localhost:4321) to view the project.

---

## Content Management Workflow

To add, update, or remove events, the content editor only needs to interact with the Google Sheet.

1.  **Open the `Club Calendar CMS` Google Sheet.**
2.  Navigate to the correct tab for the event type (e.g., `Social` for a party, `Regular Rides` for a standard ride).
3.  Add or edit a row with the event's details.
4.  **Crucially, ensure the `status` column is set to `Published` for the event to appear on the website.** Any other value (or an empty cell) will keep the event hidden.
5.  **Trigger a Rebuild:** Changes in the Google Sheet are **not live instantly**. The Astro site must be rebuilt and redeployed to fetch the new data. On a hosting platform like Vercel or Netlify, this is typically done by pushing a new commit to the Git repository.

---

## Ideas for Future Development

This POC provides a solid foundation. Here are several ideas for extending its functionality:

*   **1. Event Click Modals:**
    *   Use the `eventClick` callback in the FullCalendar configuration to prevent the default link behavior.
    *   Capture the event's `extendedProps` and display them in a clean, accessible modal/popup window, showing details like guidance, location, etc.

*   **2. Dynamic Event Styling:**
    *   Use the `eventClassNames` callback to dynamically add a CSS class based on the `eventType` (e.g., `event-social`, `event-ride-beginner`).
    *   Add corresponding CSS rules to style these classes with different background colors, making the calendar more visually scannable.

*   **3. Automated Deployments via Webhook:**
    *   For a true CMS experience, create a "Publish" button directly within the Google Sheet using Apps Script.
    *   This button would trigger a "build hook" URL provided by your hosting service (Vercel, Netlify, etc.), starting a new deployment automatically without developer intervention.

*   **4. Client-Side Filtering:**
    *   Add a set of checkboxes or a multi-select dropdown to the page UI (e.g., "Show: [x] Social [x] Regular Rides").
    *   Add JavaScript logic to filter the master `events` array and call FullCalendar's `refetchEvents()` method to update the view instantly without a page reload.

*   **5. Refactor to a Reusable Component:**
    *   For use in a larger site, move the entire calendar logic (HTML structure, data fetching in the frontmatter, and the `<script>` tag) into a reusable Astro component (e.g., `src/components/Calendar.astro`). This would allow you to place the calendar on any page with a single line: `<Calendar />`.