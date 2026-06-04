# Monsoon Atlas

A comprehensive web portal for atmospheric science and climate analytics, providing rainfall visualization, climate model analysis, and energy sector impact assessments.

**Built by:** Anay Pathak & Shreeya Nadgowda  
**Guided by:** Prof. Akshaya Nikumbh  
**Affiliation:** Centre for Climate Studies, IIT Bombay

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Running the Application](#running-the-application)
- [Key Features](#key-features)

---

## 🌍 Overview

Monsoon Atlas is an interactive climate analytics platform designed to visualize and analyze:
- **Regional rainfall patterns** using district-level geographic data
- **Climate model performance** via Taylor diagrams and attribution ranking
- **Extreme weather events** and precipitation variability
- **Energy sector impacts** of monsoon patterns
- **Atmospheric physics** and climate terminology

The platform integrates real climate data (CMIP6 models, SSP scenarios) with interactive visualizations using MapTiler SDK, Plotly, and Chart.js.

---

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Static page templates served from Express.js
- **CSS3 + Tailwind CSS** - Responsive design with utility-first framework
- **JavaScript (ES6+)** - DOM manipulation, data visualization, API interactions
- **Visualization Libraries:**
  - **MapTiler SDK v2.2.0** - Geographic mapping and district-level visualization
  - **Chart.js** - Rainfall statistics and trend charts
  - **Plotly.js** - Scientific plots (Taylor diagrams)

### Backend
- **Node.js + Express.js** - RESTful API server and static file serving
- **MongoDB + Mongoose** - Climate data persistence and schema validation
- **dotenv** - Environment variable management

### Deployment
- **Vercel** - Cloud deployment and hosting
- **Git** - Version control

### Development Tools
- **Tailwind CSS CLI** - CSS utility generation
- **Prettier** - Code formatting

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│      Client (Static HTML Pages)         │
│  ├─ Rainfall Analysis                   │
│  ├─ Climate Model Evaluation            │
│  ├─ Physics & Education                 │
│  └─ Energy Sector Impact                │
└──────────────┬──────────────────────────┘
               │ Fetch API / HTTP
┌──────────────▼──────────────────────────┐
│     Express.js Backend (Port 3000)      │
│  ├─ /pages/* → HTML routing             │
│  ├─ /api/* → REST endpoints             │
│  └─ /public, /assets → Static assets    │
└──────────────┬──────────────────────────┘
               │ Mongoose ODM
┌──────────────▼──────────────────────────┐
│    MongoDB Database                     │
│  ├─ Mean Rainfall Statistics            │
│  ├─ SSP Scenario Data                   │
│  ├─ Climate Model Metrics               │
│  └─ Contact Form Submissions            │
└─────────────────────────────────────────┘
```

---

## 📁 Project Structure

### Root Level
```
MA-MONSOON/
├── package.json           # Project dependencies and scripts
├── vercel.json           # Vercel deployment configuration
├── .env                  # Environment variables (MongoDB URI, secrets)
├── .env.example          # Environment variable template
├── README.md             # This file
├── client/               # Frontend application
└── Server/               # Backend application
```

---

## 📂 Detailed Folder Structure

### `/client` - Frontend Application

#### `/client/pages` - HTML Page Templates
Static HTML5 pages served by Express.js, containing embedded CSS and JavaScript.

| File | Purpose |
|------|---------|
| `index.html` | **Home page** - Hero section, feature cards, project overview |
| `index copy.html` | **Alternative home page** - Backup/variant version |
| `precipitation.html` | **Rainfall Analysis Tool** - District-level map visualization, rainfall statistics, state comparisons, decade-averaged trends |
| `climate_model.html` | **Climate Model Evaluation** - Taylor diagram, attribution ranking with sort toggles, future projections visualization |
| `physics.html` | **Atmospheric Physics** - Educational content on monsoon physics with interactive visualizations |
| `understanding_terms.html` | **Terminology Guide** - Glossary of climate and meteorological terms |
| `energy_sector.html` | **Energy Impact Analysis** - Climate impacts on energy systems with calculations |
| `people.html` | **Team Page** - Contributors and team member profiles |
| `contact.html` | **Contact Form** - User feedback submission with rating system |

**Key Features of Pages:**
- Responsive glassmorphism navbar with Contact Us integration
- Dark/light theme support via CSS variables
- SEO optimization with proper meta tags
- Accessibility features (semantic HTML, ARIA labels)
- Progressive enhancement (works with/without JavaScript)

#### `/client/assets/js` - Frontend Scripts
Modular JavaScript for page-specific functionality.

| File | Purpose |
|------|---------|
| `climate_model.js` | Climate model ranking logic, Taylor diagram initialization |
| `index.js` | Home page animations and interactions |
| `precipitation.js` | Map interactions, district selection, trend calculations |

**Note:** Most functionality is inline in HTML files using `<script>` tags for simplicity.

#### `/client/public` - Static Assets & Data

##### `/public/data` - Climate Datasets
JSON and GeoJSON files containing climate model and rainfall data.

| File | Purpose | Format |
|------|---------|--------|
| `all_models_taylor.json` | CMIP6 climate model metrics for Taylor diagrams | JSON array of model objects |
| `CMIP6_model_metric.json` | Model-specific accuracy/performance metrics | JSON lookup table |
| `model_forcing.json` | Radiative forcing scenarios (RCP, SSP) | JSON array with forcing values |
| `ssp_models_name.json` | Shared Socioeconomic Pathway scenario labels | JSON mapping |
| `stateName.json` | India state names and metadata | JSON array |
| `district_mean_scaled_clean.geojson` | District-level rainfall statistics (GeoJSON) | GeoJSON FeatureCollection |
| `district_mean_scaled_fixed.geojson` | Alternative processed district data | GeoJSON FeatureCollection |

**Data Usage:**
- GeoJSON files power MapTiler map visualization with district click interactions
- JSON data sources for Chart.js rainfall comparison charts
- Model metrics used in climate ranking UI

##### `/public/images` - Image Assets
Logo files, icons, and visual assets used across pages.

##### `/public/chatbot-widget.js` - Chatbot Integration (Optional)
Third-party chatbot script for user support (currently unused in climate_model.html).

#### `/client/src` - Styling

| File | Purpose |
|------|---------|
| `input.css` | Raw Tailwind CSS with custom variable definitions |
| `output.css` | Compiled Tailwind CSS (auto-generated) |

**CSS Architecture:**
- CSS custom properties for theming (--navy, --sky, --cream, etc.)
- Tailwind utility classes for responsive layouts
- Inline styles for fine-tuned component styling
- Mobile-first responsive design with media queries

#### `/client/utils` - Utility Functions

| File | Purpose |
|------|---------|
| `fetch.js` | Helper functions for API calls to backend endpoints |

**Example Usage:**
```javascript
// POST request to contact endpoint
fetch('/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name, email, message })
})
```

---

### `/Server` - Backend Application

#### `/Server/index.js` - Main Server Entry Point
Express.js application initialization and middleware configuration.

**Key Responsibilities:**
- Initialize Express app
- Mount middleware (JSON parser, static file serving)
- Load environment variables from `.env`
- Connect to MongoDB
- Start server on port 3000
- Serve home page at `/`

**Routes Mounted:**
- `/pages/*` → HTML page routing (via `./routes/pages.js`)
- `/api/*` → REST API endpoints (via `./api/precipitation.js`)
- `/public/*` → Static assets (images, data files)
- `/assets/*` → Frontend scripts
- `/utils/*` → Client-side utilities

#### `/Server/routes` - URL Routing

##### `pages.js` - Page Routing
Maps URL paths to HTML template files.

**Routes:**
```
GET /pages/precipitation  → client/pages/precipitation.html
GET /pages/climate_model  → client/pages/climate_model.html
GET /pages/physics        → client/pages/physics.html
GET /pages/energy_sector  → client/pages/energy_sector.html
GET /pages/understanding_terms → client/pages/understanding_terms.html
GET /pages/contact        → client/pages/contact.html
GET /pages/people         → client/pages/people.html
```

#### `/Server/api` - REST API Endpoints

##### `precipitation.js` - Data & Form API
Handles both data serving and user submissions.

**Key Endpoints:**

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/rainfall/:state` | Fetch rainfall data for a specific state |
| `GET` | `/api/models` | Get list of available climate models |
| `POST` | `/api/contact` | Submit contact form |

**Contact Endpoint Logic:**
- Validates required fields (name, email, message)
- Accepts optional feedback type and rating
- Logs submissions to console
- Returns JSON success response

#### `/Server/models` - Mongoose Schemas
Database schemas defining data structure and validation.

| File | Purpose | Collections |
|------|---------|-------------|
| `mean_rainfall.js` | Rainfall statistics schema | `mean_rainfall_*` |
| `climate_model.js` | Climate model metadata | `climate_models` |
| `ssp_data.js` | SSP scenario projections | `ssp_projections` |
| `taylor_metrics.js` | Taylor diagram metrics | `taylor_metrics` |
| `extreme.js` | Extreme weather events | `extreme_events` |
| `dry.js` | Drought statistics | `dry_spells` |

**Example Schema (mean_rainfall.js):**
```javascript
{
  state: String,
  district: String,
  mean: Number,
  std_dev: Number,
  trend: Number,
  correlation: Number,
  variability: Number,
  decade_averages: [Number],
  data_source: String,
  updated_at: Date
}
```

#### `/Server/utils` - Helper Functions

##### `db.js` - MongoDB Connection Manager
Manages database connection and query operations.

**Key Functions:**
```javascript
mongoDB.connect(mongoUri)      // Connect to MongoDB
mongoDB.getData(schema, query) // Fetch documents
mongoDB.saveData(schema, data) // Save documents
```

**Connection Pooling:**
- Mongoose connection pooling for performance
- Automatic reconnection on failure
- Connection monitoring and logging

#### `/Server/middleware` - Express Middleware
Placeholder directory for custom middleware (authentication, logging, validation).

Currently used:
- `express.json()` - Parse JSON request bodies
- `express.static()` - Serve static files

---

## ⚙️ Setup & Installation

### Prerequisites
- **Node.js** v18.0.0 or higher
- **npm** or **yarn** package manager
- **MongoDB** instance (local or cloud - MongoDB Atlas)
- **Git** for version control

### Environment Variables
Create a `.env` file in the root directory:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/monsoon-atlas
NODE_ENV=production
PORT=3000
```

### Installation Steps

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd "MA-MONSOON - Copy"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your MongoDB URI
   ```

4. **Build Tailwind CSS (if needed):**
   ```bash
   npx tailwindcss -i ./client/src/input.css -o ./client/src/output.css
   ```

---

## 🚀 Running the Application

### Development Mode
```bash
node Server/index.js
```
- Access at `http://localhost:3000`
- Hot-reload: Restart server manually on code changes
- MongoDB connection required

### Production Mode (Vercel)
```bash
vercel deploy
```
- Deployed at configured Vercel domain
- Environment variables set in Vercel dashboard
- CI/CD pipeline automatic on git push

### API Testing
```bash
# Get rainfall data
curl http://localhost:3000/api/rainfall/Telangana

# Submit contact form
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "message": "Great tool!",
    "type": "Feedback",
    "rating": 5
  }'
```

---

## ✨ Key Features

### Data Visualization
- **District-level geographic mapping** using MapTiler
- **Rainfall trend analysis** with 10-year rolling averages
- **Taylor diagrams** for climate model evaluation
- **Bar/line charts** for multi-model comparisons

### Climate Data Integration
- CMIP6 climate model metrics
- SSP 1.9/2.6/4.5/8.5 scenario projections
- State and district-level rainfall statistics
- Extreme weather event tracking

### User Interactions
- **Interactive map** - Click districts for detailed statistics
- **Ranking system** - Sort/filter climate models by performance
- **Form validation** - Client-side validation for contact submissions
- **Responsive design** - Works on desktop, tablet, and mobile

### Analytics & Feedback
- Contact form for user inquiries
- Rating system for user experience
- Form submission logging to MongoDB
- Real-time form validation

---

## 📊 Data Flow

```
User Browser
    ↓
[HTML Pages with embedded JS]
    ↓
Fetch API calls
    ↓
Express.js Router
    ↓
API Handlers / Page Renderers
    ↓
MongoDB Queries (via Mongoose)
    ↓
JSON Response / HTML Template
    ↓
Client JS processes & renders
```

---

## 🔐 Security Considerations

- Environment variables stored in `.env` (not in version control)
- Input validation on contact form (frontend + backend)
- CORS headers (if needed for API calls)
- MongoDB connection string secured
- No sensitive data in frontend code

---

## 📦 Dependencies

### Core
- `express@^5.2.1` - Web framework
- `mongoose@^9.6.2` - MongoDB ODM
- `dotenv@^17.4.2` - Environment variables

### Frontend
- `tailwindcss@^4.3.0` - CSS framework
- Chart.js (CDN) - Charting library
- Plotly.js (CDN) - Scientific plots
- MapTiler SDK (CDN) - Geographic mapping

### Development
- `prettier@^3.8.3` - Code formatter

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit changes (`git commit -am 'Add feature'`)
4. Push to branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 📄 License

ISC License - See LICENSE file for details

---

## 📧 Contact & Support

For questions, suggestions, or bug reports, use the **Contact Us** page or reach out to:
- **Anay Pathak** - Developer
- **Shreeya Nadgowda** - Developer
- **Prof. Akshaya Nikumbh** - Mentor

---

**Last Updated:** June 2026  
**Status:** Active Development
