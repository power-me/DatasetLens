# DatasetLens — Smart CSV Dataset Analyzer & ML Preprocessing Assistant

**DatasetLens** is a modern, responsive web application built for data scientists, machine learning engineers, and analysts. It allows users to upload raw CSV files, explore dataset distributions, identify data-quality bottlenecks, and receive intelligent rule-based ML preprocessing advisories — entirely client-side in the browser.

---

## 🌟 Key Features

### 1. Interactive Dashboard & File Ingestion
- **Drag-and-Drop CSV Uploader**: Smooth, instant file parsing powered by PapaParse with malformed CSV and empty-state detection.
- **Built-in Curated Datasets**: One-click scenario loading for:
  - *Telecom Customer Churn*: Real-world missingness, duplicates, high cardinality, and target imbalance.
  - *Housing Market Prices*: Extreme scale variances, continuous property stats, and outliers.
  - *Healthcare & Patient Risk*: Severe binary class skew and medical vital metrics.
- **100% Client-Side Privacy**: Zero data leaves your computer. All parsing, mathematical statistics, and transformations execute purely in browser memory.

### 2. Deep Dataset Overview & Exploration
- **Dimensional Metrics**: Instant counts of total rows, columns, and total cells.
- **Type Distribution**: Automatic identification of numerical, categorical, and boolean features.
- **Data Completeness & Quality Score**: Real-time evaluation of missing values and duplicate rows with a weighted Data Quality Health Score (0–100).
- **Searchable, Paginated Table Preview**: Column-type badges, dynamic search, row indices, and clear visual highlighting for missing/null cells.

### 3. Column-Wise Statistical Analysis
- **Numerical Columns**: Mean, median, minimum, maximum, standard deviation, interquartile range (IQR), and outlier counts.
- **Categorical Columns**: Unique distinct counts, mode class, class percentage, and frequency breakdown.
- **Boolean Features**: Positive/Negative incidence ratios and counts.
- **Interactive Visualizations**: High-performance histograms and bar charts rendered with **Recharts**.

### 4. ML Preprocessing Advisory (Rule-Based)
Deterministic diagnostic recommendations tailored for machine learning pipelines:
- **Missing Numerical Values**: Recommends median imputation (especially when outliers are present) or mean imputation.
- **Missing Categorical Values**: Recommends mode imputation or creating a dedicated `"Missing"` category.
- **Duplicate Rows**: Recommends deduplication to prevent data leakage between train/test splits.
- **Class / Category Imbalance**: Identifies majority class dominance (>80%) and suggests stratified splits, SMOTE, or balanced class weights.
- **Scale Discrepancies**: Detects magnitude variance across numerical features and recommends `StandardScaler`, `RobustScaler`, or `MinMaxScaler`.
- **High Cardinality**: Flags features with high distinct value ratios and advises target encoding, frequency encoding, or grouping rare categories before one-hot encoding.
- **Copyable Scikit-Learn Code**: Ready-to-paste Python snippets for your Jupyter Notebooks or training scripts.

### 5. Interactive Data Cleaning Studio & CSV Export
- **One-Click Deduplication**: Remove all duplicate records while tracking rows saved.
- **Feature Selection**: Toggle columns to keep or drop before feeding downstream models.
- **Custom Missing-Value Treatment**: Select per-column strategies:
  - Drop rows with nulls
  - Impute with Median (Robust)
  - Impute with Mean
  - Impute with Mode (Most frequent)
  - Fill custom constant
- **Live Pipeline Audit**: Real-time counters showing rows removed, columns dropped, and cells imputed.
- **In-App Refresh**: Instantly apply transformations to re-evaluate the dataset health score.
- **Cleaned CSV Export**: Download the cleansed dataset with a single click.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Framework** | React 18 + Vite |
| **Language** | TypeScript (Strict mode) |
| **Styling** | Tailwind CSS (Dark Navy & Purple SaaS aesthetic) |
| **Charts** | Recharts (Responsive SVG histograms & frequency charts) |
| **CSV Parsing & Export** | PapaParse |
| **Icons** | Lucide React |

---

## 📁 Project Structure

```text
DatasetLens/
├── sample-data/                     # Sample CSV datasets for direct file upload testing
│   ├── customer_churn_dataset.csv
│   ├── housing_market_data.csv
│   └── medical_patient_vitals.csv
├── src/
│   ├── components/
│   │   ├── analysis/               # Column analysis, histograms, and frequency charts
│   │   │   └── ColumnAnalysisView.tsx
│   │   ├── cleaning/               # Cleaning studio, deduplication, imputation
│   │   │   └── CleaningStudioView.tsx
│   │   ├── dashboard/              # Ingestion zone, hero, sample dataset cards
│   │   │   └── UploadZone.tsx
│   │   ├── layout/                 # Sidebar navigation and sticky header
│   │   │   ├── Header.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── ml/                     # ML recommendations advisory and code snippets
│   │   │   └── MLRecommendationsView.tsx
│   │   └── overview/               # Health score, metrics grid, data preview table
│   │       ├── DataTablePreview.tsx
│   │       └── MetricsGrid.tsx
│   ├── types/
│   │   └── dataset.ts              # TypeScript definitions for metrics, state, and recs
│   ├── utils/
│   │   ├── csvExporter.ts          # PapaParse CSV export utility
│   │   ├── csvParser.ts            # CSV parsing and error handling
│   │   ├── dataCleaner.ts          # Deduplication and imputation engine
│   │   ├── mlRecommender.ts        # Rule-based ML preprocessing heuristics
│   │   ├── sampleDatasets.ts       # Embedded realistic sample datasets
│   │   └── statistics.ts           # Math calculations (mean, median, IQR, histograms)
│   ├── App.tsx                     # Main layout & state coordinator
│   ├── index.css                   # Tailwind styles, glassmorphism, scrollbars
│   └── main.tsx                    # React entry point
├── index.html                      # HTML template with dark theme metadata
├── package.json                    # Dependencies and scripts
├── tailwind.config.js              # Custom dark theme color palette
├── tsconfig.json                   # TypeScript configuration
├── vercel.json                     # Production deployment config
└── vite.config.ts                  # Vite build configuration with chunk optimization
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher recommended)
- npm or yarn

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/DatasetLens.git
cd DatasetLens

# Install dependencies
npm install
```

### Running Locally
```bash
# Start Vite development server
npm run dev
```
Open your browser at `http://localhost:5173` to explore DatasetLens.

### Building for Production
```bash
# Compile TypeScript and bundle with Vite
npm run build

# Preview production build locally
npm run preview
```

---

## 🌐 Deployment

### Deploying to Vercel
DatasetLens is pre-configured with `vercel.json`:
1. Push your code to GitHub.
2. Import the repository into [Vercel](https://vercel.com).
3. The framework preset will automatically recognize Vite. Click **Deploy**.

### Deploying to Netlify or GitHub Pages
Run `npm run build` and publish the generated `dist/` directory.

---

## 🔒 Privacy & Security

DatasetLens operates entirely inside the client's browser sandbox:
- **No API keys or backend servers required.**
- **No telemetry, trackers, or external storage.**
- **Data stays strictly on the client machine.**

---

## 📄 License
MIT License. Free to use for personal, academic, or commercial machine learning projects.
