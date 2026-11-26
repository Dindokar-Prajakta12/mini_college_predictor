# Mini College Predictor 🎓

A responsive, rule-based web application built with **React** and **Tailwind CSS** that helps students find colleges they are eligible for based on course, exam rank, preferred state, and annual fee budget.

---

## 🛠️ Install and Run Commands

Run these exact commands in your terminal:

```bash
# 1. Install project dependencies
npm install

# 2. Start the local development server
npm run dev
```

- Open **`http://localhost:5173/`** in your browser.
- To create a production build: `npm run build`
- To preview the production build locally: `npm run preview`

---

## 📌 Assumptions Made

- **Rank Merit**: Lower rank numbers represent higher merit (e.g., Rank 8,500 is better than 12,000). A candidate qualifies if `candidateRank <= college.closingRank`.
- **State Selection**: Choosing `"Any"` matches colleges across all states nationwide, while selecting a specific state enforces an exact match (`college.state === selectedState`).
- **Fee Budget**: A college is eligible only if `college.annualFee <= maxAnnualFee`.
- **Dataset Scope**: The current dataset contains 8 verified colleges across B.Tech and MBA courses.

---

## 🚀 Production Handoff Notes

### 1. REST API
- **Endpoint**: Expose a `POST /api/v1/colleges/predict` endpoint that accepts search criteria in the JSON body and returns ranked matching colleges.
- **Request / Response Shape**:
  ```json
  // Request: POST /api/v1/colleges/predict
  {
    "course": "B.Tech",
    "examRank": 10000,
    "preferredState": "Any",
    "maxAnnualFee": 200000
  }

  // Response: 200 OK
  {
    "success": true,
    "count": 3,
    "data": [
      { "id": 1, "name": "Northstar Institute of Technology", "course": "B.Tech", "state": "Karnataka", "closingRank": 12000, "annualFee": 180000 },
      { "id": 2, "name": "Western School of Engineering", "course": "B.Tech", "state": "Maharashtra", "closingRank": 25000, "annualFee": 145000 },
      { "id": 4, "name": "Deccan College of Engineering", "course": "B.Tech", "state": "Telangana", "closingRank": 40000, "annualFee": 110000 }
    ]
  }
  ```

### 2. Accounts and Security
- **Data Storage**: Store user accounts in a `users` table (`id`, `email`, `password_hash`, `created_at`) and search history in a `saved_predictions` table (`id`, `user_id`, `criteria_json`, `created_at`) using PostgreSQL.
- **Security Controls**: Enforce JWT/OAuth2 authentication with bcrypt password hashing, input sanitization/schema validation (Zod), rate limiting (e.g., 60 req/min per IP), and CORS origin whitelisting.

### 3. Data Model
- **Schema**: Create normalized tables for `colleges` (`id`, `name`, `state`, `website`, `created_at`) and `college_courses` (`id`, `college_id`, `course_name`, `closing_rank`, `annual_fee`).
- **Indexes**: Create compound B-tree index on `(course_name, state, closing_rank)` and an index on `(annual_fee)` for fast range queries, plus a GIN full-text index on `colleges.name`.

### 4. SEO and Performance
- **Server-Side Rendering (SSR / SSG)**: Use Next.js SSR/SSG with pre-rendered state and course landing pages, OpenGraph meta tags, and `EducationalOrganization` JSON-LD schema for search indexing.
- **Core Web Vitals (LCP & CLS)**: Preload critical fonts, inline critical Tailwind CSS, and set explicit layout dimensions/skeletons for the results container to eliminate Cumulative Layout Shift (CLS).
