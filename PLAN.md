# ATS Resume Scorer - Technical Documentation

## Project Overview

The ATS (Applicant Tracking System) Resume Scorer is a full-stack web application that analyzes resumes against job descriptions and searches for relevant job opportunities.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           ATS RESUME SCORER                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────┐        ┌──────────────────────────────────────────┐ │
│  │                     │        │                                          │ │
│  │   FRONTEND          │        │   BACKEND (FastAPI)                     │ │
│  │   (React + Vite)   │◄──────►│   (Python)                              │ │
│  │                     │        │                                          │ │
│  │   - Resume Upload  │        │   - Resume Parser                        │ │
│  │   - Job Search     │        │   - Skill Extractor                     │ │
│  │   - Score Display  │        │   - ATS Scorer                          │ │
│  │   - AI Analysis    │        │   - Job Search Crawler                  │ │
│  │                     │        │   - AI Model (Phi-3-mini)               │ │
│  └─────────────────────┘        └──────────────────────────────────────────┘ │
│            │                                    │                            │
│            │ HTTP                               │                            │
│            ▼                                    ▼                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │                     EXTERNAL APIs                                       │ │
│  │                                                                          │ │
│  │   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐                 │ │
│  │   │   Adzuna    │   │    Lever    │   │ GreenHouse  │                 │ │
│  │   │    API      │   │   (ATS)     │   │    (ATS)    │                 │ │
│  │   └─────────────┘   └─────────────┘   └─────────────┘                 │ │
│  │                                                                          │ │
│  │   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐                 │ │
│  │   │    Ashby    │   │  Smart      │   │  DuckDuckGo │                 │ │
│  │   │   (ATS)     │   │Recruiters   │   │   (Search)  │                 │ │
│  │   └─────────────┘   └─────────────┘   └─────────────┘                 │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

### Backend
- **FastAPI** - Web framework
- **Python 3.x** - Server language
- **Transformers** - AI model (Phi-3-mini)
- **BeautifulSoup** - Web scraping
- **PyPDF2, python-docx** - Resume parsing

---

## Project Structure

```
c:/Users/vijayjoping/vs code/c++ dsa/
│
├── PLAN.md                           # This file
│
├── ats_pipeline/                      # Backend
│   ├── api.py                        # FastAPI endpoints
│   ├── pipeline.py                    # ATS pipeline
│   ├── resume_parser.py               # PDF/DOCX parsing
│   ├── skill_extractor.py             # Skill extraction
│   ├── ats_scorer.py                 # ATS scoring logic
│   ├── job_search.py                  # Job search utilities
│   ├── job_search_crawler.py          # Web crawlers
│   ├── config.py                      # Configuration
│   └── requirements.txt               # Python dependencies
│
└── ats_frontend/                     # Frontend
    ├── src/
    │   ├── App.tsx                    # Main React app
    │   ├── main.tsx                   # Entry point
    │   ├── index.css                  # Global styles
    │   ├── components/
    │   │   ├── ui/                    # Reusable UI components
    │   │   │   ├── button.tsx
    │   │   │   ├── card.tsx
    │   │   │   ├── input.tsx
    │   │   │   ├── textarea.tsx
    │   │   │   ├── label.tsx
    │   │   │   └── tabs.tsx
    │   │   └── JobsPage.tsx           # Job search page
    │   └── lib/
    │       └── utils.ts               # Utility functions
    ├── package.json                   # Node dependencies
    ├── vite.config.ts                 # Vite configuration
    └── tsconfig.json                  # TypeScript configuration
```

---

## How It Works

### 1. Resume Analysis Flow

```
┌──────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   Upload     │      │   Parse Resume  │      │  Extract Skills │
│   Resume     │─────►│   (PDF/DOCX)    │─────►│                 │
└──────────────┘      └─────────────────┘      └─────────────────┘
                                                          │
                                                          ▼
┌──────────────┐      ┌─────────────────┐      ┌─────────────────┐
│  Display     │◄─────┤   Combine       │◄─────┤  Calculate      │
│  Results     │      │   Scores        │      │  Scores         │
└──────────────┘      └─────────────────┘      └─────────────────┘
```

**Steps:**
1. User uploads resume (PDF, DOCX, or TXT)
2. Backend extracts text using ResumeParser
3. SkillExtractor identifies technical skills
4. ATSScorer calculates match score against job description
5. Optional: AI model (Phi-3-mini) provides enhanced analysis
6. Results displayed with scores, feedback, and suggestions

---

### 2. Job Search Flow

```
┌──────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   User       │      │   Parse Query   │      │   Try Adzuna    │
│   Searches   │─────►│   & Filters     │─────►│   API           │
└──────────────┘      └─────────────────┘      └─────────────────┘
                                                          │
                        ┌─────────────────┐              │
                        │   Try ATS       │◄─────────────┘
                        │   Crawlers      │
                        └─────────────────┘
                                  │
                        ┌─────────────────┐
                        │  Try Search     │
                        │  Engine         │
                        └─────────────────┘
                                  │
                        ┌─────────────────┐
                        │  Return Results │
                        │  or Error       │
                        └─────────────────┘
```

**Search Methods:**
1. **Adzuna API** - Comprehensive job search API
2. **ATS Crawlers** - Scrape Lever, Greenhouse, Ashby, SmartRecruiters
3. **Search Engine** - DuckDuckGo for job listings

**Filters Supported:**
- Job Type: full-time, part-time, contract, internship
- Work Type: remote, onsite, hybrid
- Experience: entry, mid, senior
- Salary Range: min/max

---

### 3. AI Analysis Flow

```
┌──────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   Resume     │      │   Build Prompt │      │   Local Model   │
│   Text       │─────►│   (Structured) │─────►│   Phi-3-mini    │
└──────────────┘      └─────────────────┘      └─────────────────┘
                                                          │
                                                          ▼
┌──────────────┐      ┌─────────────────┐      ┌─────────────────┐
│  Display     │◄─────┤   Parse JSON    │◄─────┤   Generate      │
│  Insights    │      │   Response      │      │   Analysis      │
└──────────────┘      └─────────────────┘      └─────────────────┘
```

**AI Features:**
- ATS Score (0-100)
- Extracted Skills
- Missing Skills
- Strengths
- Suggestions

---

## API Endpoints

### Backend (FastAPI)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | API information |
| `/health` | GET | Health check |
| `/api/analyze/resume` | POST | Analyze resume only |
| `/api/score/pdf` | POST | Score resume vs jobs (file) |
| `/api/score/text` | POST | Score resume vs jobs (text) |
| `/api/score/ai` | POST | AI-powered scoring |
| `/api/score/full` | POST | Full scoring (traditional + AI) |
| `/api/jobs/search` | POST | Search for jobs |
| `/api/jobs/explore` | POST | Explore jobs by skills |
| `/api/jobs/sources` | GET | List job sources |

---

## Data Models

### ResumeAnalysis
```
{
  candidate_name: string,
  ats_score: number,
  formatting_score: number,
  keywords_found: string[],
  feedback: string[],
  suggestions: string[],
  cleaned_text_length: number
}
```

### JobSearchResult
```
{
  title: string,
  link: string,
  apply_link: string,
  company: string,
  location: string,
  source: string,
  domain: string,
  description: string,
  salary_min: number,
  salary_max: number,
  job_type: string,
  work_type: string,
  relevance_score: number,
  posted_date: string
}
```

### AIAnalysis
```
{
  ats_score: number,
  extracted_skills: string[],
  missing_skills: string[],
  strengths: string[],
  suggestions: string[],
  model_used: string
}
```

---

## Running the Application

### Start Backend
```bash
cd ats_pipeline
python -m uvicorn api:app --host 127.0.0.1 --port 8007
```

### Start Frontend
```bash
cd ats-frontend
npm run dev
```

### Access
- Frontend: http://localhost:5173
- Backend API: http://localhost:8007
- API Docs: http://localhost:8007/docs

---

## Key Features

1. **Resume Parsing**
   - Supports PDF, DOCX, TXT files
   - Extracts text and structure

2. **Skill Extraction**
   - Identifies 100+ technical skills
   - Categorizes by type

3. **ATS Scoring**
   - Keyword matching
   - Similarity scoring
   - Formatting analysis

4. **AI Analysis**
   - Local model (Phi-3-mini)
   - Fallback to HuggingFace API
   - Structured JSON output

5. **Job Search**
   - Multiple search methods
   - Comprehensive filters
   - Relevance scoring

---

## Configuration

### Environment Variables
- `HF_TOKEN` - HuggingFace API token (optional)
- `ADZUNA_APP_ID` - Adzuna API ID
- `ADZUNA_APP_KEY` - Adzuna API Key

### Constants (config.py)
- `SKILLS` - List of skills to match
- `SCORING_WEIGHTS` - Score calculation weights
- `EMBEDDING_MODEL` - Model for embeddings

---

## Troubleshooting

### Issue: Job Search Returns No Results
**Cause:** External APIs blocked or returning errors
**Solution:** 
- Check network connectivity
- Try different search methods (ATS, Search, Adzuna)
- Use VPN if APIs are blocked in your region

### Issue: AI Analysis Not Working
**Cause:** Local model not loaded or HF token invalid
**Solution:**
- Check model download status
- Verify HF_TOKEN is set
- System uses fallback to traditional scoring

### Issue: Resume Not Parsing
**Cause:** File format not supported or corrupted
**Solution:**
- Use PDF, DOCX, or TXT formats
- Check file is not password protected
- Ensure file size < 10MB

---

## Future Enhancements

1. **More Job Sources** - Add Indeed, LinkedIn, Glassdoor APIs
2. **User Accounts** - Save resumes and search history
3. **Email Alerts** - Notify when matching jobs posted
4. **Resume Builder** - Create ATS-friendly resumes
5. **Interview Prep** - Generate practice questions
6. **Salary Insights** - Market salary data
7. **Company Reviews** - Integrate Glassdoor data

---

## License

MIT License
