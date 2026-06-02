# Spendly - Personal Expense Tracker

A full-stack web application built for the Software Engineer Practical Test. Spendly allows users to track their daily expenses, visualize their spending habits with dynamic charts, and easily filter transaction histories.

##  How to Run

This application is designed to run entirely locally with zero external deployment or complex database dependencies. 

**Prerequisites:** Ensure you have [Node.js](https://nodejs.org/) installed.

### 1. Start the Backend Server
Open a terminal in the root folder and run:
\`\`\`bash
cd backend
npm install
node server.js
\`\`\`
*Note: The backend runs on `http://localhost:3000`. It will automatically create the local SQLite database file (`expenses.db`) on its first run.*

### 2. Start the Frontend Client
Open a **second** terminal window in the root folder and run:
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`
*Vite will provide a local URL (e.g., `http://localhost:5173`). Open this in your browser to view the app.*

---

## Stack Choices & Tradeoffs

* **Frontend: React (via Vite)**
    * *Why:* Vite offers lightning-fast HMR (Hot Module Replacement) and compilation, optimizing the strict 2-hour development window. React's component-based nature makes handling dynamic UI states (like filters and modals) seamless. 
    * *Tradeoff:* Skipped heavy meta-frameworks like Next.js because Server-Side Rendering (SSR) is overkill for a local, single-user dashboard.
* **Backend: Node.js + Express**
    * *Why:* Extremely lightweight and unopinionated. Allows for rapid scaffolding of a REST API without heavy boilerplate.
* **Database: SQLite**
    * *Why:* Fulfills the "Runs locally - no deployment required" constraint perfectly. It uses a single local file, requiring no Docker containers or external cloud databases for the reviewer to set up.
* **Data Visualization: Recharts**
    * *Why:* Provides responsive, accessible SVG charts out of the box to elevate the "Monthly Summary" requirement beyond a simple text list.

---

##  What's Done vs. Skipped

### Done (Requirements Met & Exceeded)
* **Full CRUD & Filtering:** All exact requirements (Title, Amount, Category, Date, Note) are implemented. The filtering engine correctly parses partial string matches, exact categories, and specific date boundaries.
* **Accessible UI/UX:** Implemented a floating modal for adding/editing transactions to prevent unnecessary scrolling on standard laptop displays. Added a Light/Dark mode toggle for user accessibility.
* **Dynamic Data:** The pie chart and summary total update dynamically based on the active date/category filters.
* **Edge Cases:** Empty states are gracefully handled (both when the database is empty and when a filter returns zero results). Dates default to the current day dynamically. Currency is formatted natively using `Intl.NumberFormat` for INR (₹).

### Skipped (Per the Guidelines)
* **Authentication & Multi-user support:** The app acts as a single-tenant local instance.
* **Multi-currency integration:** Locked to a single local currency (₹ INR) to prioritize core functionality over API exchange rate lookups.
* **Comprehensive Test Suite:** Skipped to ensure the core application logic and UI polish could be completed and delivered within the 2-hour timebox.

---

##  Known Rough Edges
* **State Management:** All state is currently managed locally inside `App.jsx`. While perfectly performant for an application of this scale, if the app were to grow to include multiple pages (e.g., Settings, Profile), a global state manager like Redux or the React Context API would need to be implemented to prevent prop-drilling.
* **Date Timezones:** Dates are stored as simple strings (`YYYY-MM-DD`). In a global production app, these would need to be stored as UTC timestamps to prevent timezone shifting when rendering on different clients.