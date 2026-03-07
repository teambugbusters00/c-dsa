import { useState, useRef, useEffect } from 'react'
import { FileUp, Upload, AlertCircle, CheckCircle, Plus, Trash2, ChevronDown, ChevronUp, Loader2, Sparkles, Volume2, VolumeX, Search, ExternalLink, Moon, Sun, Linkedin, Globe, Brain } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import vijayLogo from './assets/logo.png'
import profilePhoto from './assets/vijay.png'
import InterviewPage from './components/InterviewPage'

// Types
interface JobDescription {
  title: string
  text: string
  source_url?: string
}

interface ResumeAnalysis {
  candidate_name: string
  ats_score: number
  formatting_score: number
  keywords_found: string[]
  feedback: string[]
  suggestions: string[]
  cleaned_text_length: number
}

interface ScoreResult {
  job_index: number
  job_title: string
  candidate_name: string
  ats_score: number
  similarity_score: number
  skill_match_score: number
  formatting_score: number
  matched_keywords: string[]
  missing_skills: string[]
  recommendation: string
}

interface ScoreResponse {
  resume_analysis: ResumeAnalysis
  results: ScoreResult[]
  best_match: ScoreResult | null
}

interface AIAnalysis {
  ats_score?: number
  extracted_skills?: string[]
  missing_skills?: string[]
  strengths?: string[]
  suggestions?: string[]
  weaknesses?: string[]
  model_used?: string
}

interface AIScoreResponse {
  traditional_score: number
  ai_score?: number
  combined_score: number
  ai_analysis?: AIAnalysis
  available: boolean
  message: string
  model_used?: string
}

// Job Search Types
export interface JobFilters {
  job_type?: string
  experience_level?: string
  work_type?: string
  salary_min?: number
  salary_max?: number
}

interface JobSearchResult {
  title: string
  link: string
  apply_link?: string
  company: string
  location: string
  source: string
  domain: string
  description?: string
  salary_min?: number
  salary_max?: number
  job_type?: string
  work_type?: string
  relevance_score?: number
  posted_date?: string
}

interface JobSearchResponse {
  jobs: JobSearchResult[]
  method_used: string
  success: boolean
  error?: string
  total_found: number
  filters_applied?: {
    query: string
    parsed_query: string
    location: string
    job_type: string
    work_type: string
    experience_level: string
    salary_range: string
    skills_used?: string[]
  }
}

// API base URL - uses HuggingFace Space API
const API_BASE = 'https://jarvisemitra-RESUEMESEARCHANDBENDSEARCH.hf.space'

// For local development, use local server
// For production on Vercel, use relative paths or set VITE_API_URL environment variable
// Example: Set VITE_API_URL=https://your-huggingface-space.hf.space for external API

async function analyzeResume(file: File): Promise<ResumeAnalysis> {
  const formData = new FormData()
  formData.append('file', file)
  
  const response = await fetch(`${API_BASE}/api/analyze/resume`, {
    method: 'POST',
    body: formData,
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Failed to analyze resume')
  }
  
  return response.json()
}

async function scoreResumeWithJobs(file: File, jobs: JobDescription[]): Promise<ScoreResponse> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('job_descriptions', JSON.stringify(jobs))
  
  const response = await fetch(`${API_BASE}/api/score/pdf`, {
    method: 'POST',
    body: formData,
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Failed to score resume')
  }
  
  return response.json()
}

async function scoreTextResume(resumeText: string, jobs: JobDescription[]): Promise<ScoreResponse> {
  const formData = new FormData()
  formData.append('resume_text', resumeText)
  if (jobs.length > 0) {
    formData.append('job_descriptions', JSON.stringify(jobs))
  }
  
  const response = await fetch(`${API_BASE}/api/score/text`, {
    method: 'POST',
    body: formData,
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Failed to score resume')
  }
  
  return response.json()
}

async function getAIScore(resumeText: string, jobDescription: string): Promise<AIScoreResponse> {
  const response = await fetch(`${API_BASE}/api/score/ai`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      resume_text: resumeText,
      job_description: jobDescription,
      use_ai: true,
      use_local_model: true
    }),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Failed to get AI score')
  }
  
  return response.json()
}

// Job Search API function
async function searchJobs(
  query: string, 
  location: string = '', 
  method: string = 'auto',
  filters?: JobFilters
): Promise<JobSearchResponse> {
  const response = await fetch(`${API_BASE}/api/jobs/search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      location,
      method,
      job_type: filters?.job_type,
      experience_level: filters?.experience_level,
      work_type: filters?.work_type,
      salary_min: filters?.salary_min,
      salary_max: filters?.salary_max
    }),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Failed to search jobs')
  }
  
  return response.json()
}

// Explore jobs based on resume skills
async function exploreJobsBasedOnSkills(
  skills: string[],
  location?: string,
  jobType?: string,
  workType?: string
): Promise<JobSearchResponse> {
  const response = await fetch(`${API_BASE}/api/jobs/explore`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      skills,
      location,
      job_type: jobType,
      work_type: workType
    }),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Failed to explore jobs')
  }
  
  return response.json()
}

// Voice Assistant Component
function VoiceAssistant({ onSpeak, isSpeaking }: { onSpeak: () => void; isSpeaking: boolean }) {
  return (
    <button
      onClick={onSpeak}
      className={`p-2 rounded-full transition-colors ${isSpeaking ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
      title={isSpeaking ? 'Stop voice assistant' : 'Start voice assistant'}
    >
      {isSpeaking ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
    </button>
  )
}

// Score badge component
function ScoreBadge({ score }: { score: number }) {
  let colorClass = 'bg-red-100 text-red-800'
  if (score >= 80) colorClass = 'bg-green-100 text-green-800'
  else if (score >= 60) colorClass = 'bg-yellow-100 text-yellow-800'
  else if (score >= 40) colorClass = 'bg-orange-100 text-orange-800'
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
      {score}/100
    </span>
  )
}

// Job Description Input Component
function JobDescriptionInput(props: { job: JobDescription; index: number; onChange: (index: number, job: JobDescription) => void; onRemove: (index: number) => void }) {
  const { job, index, onChange, onRemove } = props
  return (
    <div className="border rounded-lg p-4 mb-4 bg-slate-50">
      <div className="flex justify-between items-center mb-3">
        <h4 className="font-medium">Job Description #{index + 1}</h4>
        <Button variant="ghost" size="sm" onClick={() => onRemove(index)} className="text-red-500 hover:text-red-700">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="space-y-3">
        <div>
          <Label htmlFor={`job-title-${index}`}>Job Title</Label>
          <Input
            id={`job-title-${index}`}
            value={job.title}
            onChange={(e) => onChange(index, { ...job, title: e.target.value })}
            placeholder="e.g., Machine Learning Engineer"
          />
        </div>
        <div>
          <Label htmlFor={`job-desc-${index}`}>Job Description</Label>
          <Textarea
            id={`job-desc-${index}`}
            value={job.text}
            onChange={(e) => onChange(index, { ...job, text: e.target.value })}
            placeholder="Paste job description here..."
            rows={4}
          />
        </div>
      </div>
    </div>
  )
}

function App() {
  const [mainTab, setMainTab] = useState('scoring')
  const [activeTab, setActiveTab] = useState('upload')
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeText, setResumeText] = useState('')
  const [jobs, setJobs] = useState<JobDescription[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isAILoading, setIsAILoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<ScoreResponse | null>(null)
  const [aiResult, setAiResult] = useState<AIScoreResponse | null>(null)
  const [expandedJobs, setExpandedJobs] = useState<Set<number>>(new Set())
  const [expandedAI, setExpandedAI] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const speechSynthRef = typeof window !== 'undefined' ? window.speechSynthesis : null
  const [darkMode, setDarkMode] = useState(true)

  // Job search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchLocation, setSearchLocation] = useState('')
  const [searchResults, setSearchResults] = useState<JobSearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchMethod, setSearchMethod] = useState('auto')
  
  // Job filters
  const [jobTypeFilter, setJobTypeFilter] = useState('')
  const [experienceFilter, setExperienceFilter] = useState('')
  const [workTypeFilter, setWorkTypeFilter] = useState('')
  const [salaryMin, setSalaryMin] = useState<number | undefined>()
  const [salaryMax, setSalaryMax] = useState<number | undefined>()

  // Load voices on mount
  useEffect(() => {
    if (speechSynthRef) {
      // Load voices (needed for some browsers)
      speechSynthRef.getVoices()
      speechSynthRef.onvoiceschanged = () => speechSynthRef.getVoices()
    }
    // Auto-play welcome message on first load
    setTimeout(() => {
      speak(welcomeMessage)
    }, 1000)
  }, [])

  // Welcome message
  const welcomeMessage = "Welcome to ATS Resume Scorer! I am your voice assistant. Here's how to use this app: First, upload your resume by clicking the upload button or paste your resume text. Then, add a job description to see how well your resume matches the job. Finally, click 'Analyze Resume' to get your scores. You will see three scores: ATS Score, AI Score, and Combined Score. The AI will also tell you your strengths, missing skills, and suggestions. Need help? Click the speaker button to hear this again!"

  const speak = (text: string) => {
    if (!speechSynthRef) return
    
    // Stop any current speech
    speechSynthRef.cancel()
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.9
    utterance.pitch = 1.2  // Higher pitch for female voice
    
    // Try to find a female voice
    const voices = speechSynthRef.getVoices()
    const femaleVoice = voices.find(voice => 
      voice.name.includes('Female') || 
      voice.name.includes('female') ||
      voice.name.includes('Samantha') ||
      voice.name.includes('Microsoft Zira') ||
      voice.name.includes('Google US English')
    )
    if (femaleVoice) {
      utterance.voice = femaleVoice
    }
    
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    
    speechSynthRef.speak(utterance)
  }

  const handleSpeak = () => {
    if (isSpeaking) {
      speechSynthRef?.cancel()
      setIsSpeaking(false)
    } else {
      speak(welcomeMessage)
    }
  }

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  // Speak results when available
  useEffect(() => {
    if (results && !isLoading && !isAILoading) {
      const resultMessage = `Analysis complete! Your ATS Score is ${results.resume_analysis.ats_score}. ${aiResult && aiResult.ai_score ? `AI Score is ${aiResult.ai_score}. Combined Score is ${aiResult.combined_score}.` : ''} Check the screen for detailed feedback.`
      setTimeout(() => speak(resultMessage), 500)
    }
  }, [results, isLoading, isAILoading])

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      speechSynthRef?.cancel()
    }
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const allowedTypes = ['.pdf', '.docx', '.txt']
      const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
      if (!allowedTypes.includes(fileExt)) {
        setError('Invalid file type. Please upload PDF, DOCX, or TXT files.')
        speak('Invalid file type. Please upload PDF, DOCX, or TXT files.')
        return
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('File too large. Maximum size is 10MB.')
        speak('File too large. Maximum size is 10MB.')
        return
      }
      setResumeFile(file)
      setError(null)
      speak('Resume uploaded successfully!')
    }
  }

  const handleAddJob = () => {
    setJobs([...jobs, { title: '', text: '' }])
    speak('Job description added. Enter the job title and description.')
  }

  const handleJobChange = (index: number, updatedJob: JobDescription) => {
    const newJobs = [...jobs]
    newJobs[index] = updatedJob
    setJobs(newJobs)
  }

  const handleRemoveJob = (index: number) => {
    setJobs(jobs.filter((_, i) => i !== index))
    speak('Job description removed.')
  }

  const handleAnalyze = async () => {
    setIsLoading(true)
    setIsAILoading(true)
    setError(null)
    setResults(null)
    setAiResult(null)
    
    speak('Analyzing your resume. This may take a moment.')
    
    try {
      let response: ScoreResponse
      let resumeTextContent = resumeText
      
      if (activeTab === 'upload' && resumeFile) {
        if (jobs.length > 0) {
          response = await scoreResumeWithJobs(resumeFile, jobs)
        } else {
          const analysis = await analyzeResume(resumeFile)
          response = {
            resume_analysis: analysis,
            results: [],
            best_match: null
          }
        }
        resumeTextContent = await resumeFile.text()
      } else if (activeTab === 'text' && resumeText.trim()) {
        response = await scoreTextResume(resumeText, jobs)
        resumeTextContent = resumeText
      } else {
        throw new Error('Please provide a resume file or text')
      }
      
      setResults(response)
      
      if (jobs.length > 0 && jobs[0].text) {
        try {
          const ai = await getAIScore(resumeTextContent, jobs[0].text)
          setAiResult(ai)
        } catch (aiError) {
          console.error('AI scoring failed:', aiError)
        }
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMsg)
      speak('Error: ' + errorMsg)
    } finally {
      setIsLoading(false)
      setIsAILoading(false)
    }
  }

  const toggleJobExpanded = (index: number) => {
    const newExpanded = new Set(expandedJobs)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpandedJobs(newExpanded)
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    
    setIsSearching(true)
    setSearchResults([])
    setError(null)
    
    speak('Searching for jobs. Please wait.')
    
    try {
      const filters = {
        job_type: jobTypeFilter || undefined,
        experience_level: experienceFilter || undefined,
        work_type: workTypeFilter || undefined,
        salary_min: salaryMin,
        salary_max: salaryMax
      }
      const result = await searchJobs(searchQuery, searchLocation, searchMethod, filters)
      
      if (result.jobs && result.jobs.length > 0) {
        setSearchResults(result.jobs)
        if (result.success) {
          speak(`Found ${result.total_found} jobs using ${result.method_used} method.`)
        } else {
          speak('Job search completed but no results found.')
        }
      } else {
        // Don't show demo - just show no results
        setSearchResults([])
        setError('No jobs found. External APIs may be blocked. Try different keywords or location.')
        speak('No jobs found. External APIs may be blocked.')
      }
    } catch {
      // Don't show demo jobs - show error instead
      setError('No jobs found. External APIs are blocked or unavailable.')
      setSearchResults([])
      speak('No jobs found. External APIs are blocked.')
    } finally {
      setIsSearching(false)
    }
  }


  // Handle exploring jobs based on resume skills
  const handleExploreJobs = async () => {
    const skills = results?.resume_analysis?.keywords_found || []
    if (skills.length === 0) {
      setError('No skills found in resume to search for jobs')
      return
    }
    
    setIsSearching(true)
    setSearchResults([])
    setError(null)
    setMainTab('jobs')
    
    speak(`Finding jobs matching your ${skills.slice(0, 3).join(', ')} skills...`)
    
    try {
      const result = await exploreJobsBasedOnSkills(
        skills,
        searchLocation,
        jobTypeFilter || undefined,
        workTypeFilter || undefined
      )
      setSearchResults(result.jobs)
      setSearchQuery(skills.slice(0, 3).join(' '))
      
      if (result.success) {
        speak(`Found ${result.total_found} jobs matching your skills.`)
      } else {
        speak('Job search completed but no results found.')
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Search failed'
      setError(errorMsg)
      speak('Job search failed: ' + errorMsg)
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <img src={vijayLogo} alt="Logo" className="h-10 sm:h-16 w-10 sm:w-16 rounded-lg object-cover flex-shrink-0" />
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-bold truncate">Resume AI</h1>
                <p className="text-xs sm:text-sm text-gray-500 truncate hidden xs:block">I'm actively looking for AI / Machine Learning Internship Opportunities (Paid). If your team is working on Machine Learning, LLM systems, or AI products, I'd love to contribute. If my skills align with your work, please feel free to connect or reach out!</p>
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-end max-w-[60%] sm:max-w-none">
              <img src={profilePhoto} alt="Profile" className="h-8 w-8 sm:h-16 sm:w-16 rounded-full object-cover" />
              <a
                href="https://vijayjangid.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 sm:p-2 rounded-full bg-green-600 hover:bg-green-700 transition-colors"
                title="Portfolio"
              >
                <Globe className="h-3 w-3 sm:h-5 sm:w-5" />
              </a>
              <a
                href="https://www.linkedin.com/in/vijay----ramdev/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 sm:p-2 rounded-full bg-blue-600 hover:bg-blue-700 transition-colors"
                title="LinkedIn Profile"
              >
                <Linkedin className="h-3 w-3 sm:h-5 sm:w-5" />
              </a>
              <button
                onClick={toggleDarkMode}
                className="p-1.5 sm:p-2 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {darkMode ? <Sun className="h-3 w-3 sm:h-5 sm:w-5" /> : <Moon className="h-3 w-3 sm:h-5 sm:w-5" />}
              </button>
              <VoiceAssistant onSpeak={handleSpeak} isSpeaking={isSpeaking} />
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-2 sm:px-4 pb-3 sm:pb-4">
          <Tabs value={mainTab} onValueChange={setMainTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 max-w-[400px] sm:max-w-md">
              <TabsTrigger value="scoring" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                <Upload className="h-3 w-3 sm:h-4 sm:w-4" /> <span className="hidden sm:inline">Resume </span>Scoring
              </TabsTrigger>
              <TabsTrigger value="jobs" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                <Search className="h-3 w-3 sm:h-4 sm:w-4" /> Job Search
              </TabsTrigger>
              <TabsTrigger value="interview" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                <Brain className="h-3 w-3 sm:h-4 sm:w-4" /> AI Interview
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </header>

      {/* Info Card with Resume Download & Contact */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4">
        <Card className="bg-gradient-to-r from-purple-900 to-blue-900 border-purple-700">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img src={vijayLogo} alt="Logo" className="h-16 w-16 rounded-full object-cover border-2 border-purple-400" />
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-white">Vijay Jangid</h2>
                  <p className="text-sm text-purple-200">Instead of just reading about ATS systems, I decided to build one. While experimenting with resume analysis and hiring pipelines, I realized how complex real ATS systems are - parsing resumes, extracting skills, matching job descriptions, and ranking candidates. So during my free time I started building my own AI-powered ATS Resume Scoring Platform to understand the full pipeline.</p>
                  <p className="text-sm text-purple-200 mt-2">After Holi, when I started applying for new opportunities, I ran into a common problem - it's hard to know how well a resume actually performs in ATS systems.</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 justify-center">
                <a
                  href="https://www.linkedin.com/in/vijay----ramdev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded-lg text-white font-medium transition-colors"
                >
                  <Linkedin className="h-4 w-4" /> LinkedIn
                </a>
                <a
                  href="https://vijayjangid.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white font-medium transition-colors"
                >
                  <Globe className="h-4 w-4" /> Portfolio
                </a>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-purple-700">
              <p className="text-center text-purple-200 text-sm">
                <span className="font-medium text-white">Roles I'm interested in:</span> Machine Learning Intern | AI Engineer Intern | SDE Intern (Fullstack)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <main className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-6">
        {mainTab === 'scoring' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="md:col-span-1 space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Resume</CardTitle>
                <CardDescription>Upload a PDF, DOCX, or TXT file</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="upload">File Upload</TabsTrigger>
                    <TabsTrigger value="text">Paste Text</TabsTrigger>
                  </TabsList>
                  <TabsContent value="upload" className="mt-4">
                    <div className="space-y-4">
                      <div
                        className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 transition-colors"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".pdf,.docx,.txt"
                          onChange={handleFileChange}
                          className="hidden"
                          title="Upload resume file"
                        />
                        {resumeFile ? (
                          <div className="flex flex-col items-center">
                            <CheckCircle className="h-8 w-8 text-green-500 mb-2" />
                            <p className="font-medium">{resumeFile.name}</p>
                            <p className="text-sm text-gray-500">{(resumeFile.size / 1024).toFixed(1)} KB</p>
                            <Button variant="ghost" size="sm" className="mt-2" onClick={(e) => { e.stopPropagation(); setResumeFile(null) }}>
                              Change file
                            </Button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <Upload className="h-8 w-8 text-gray-400 mb-2" />
                            <p className="text-sm text-gray-600">Click to upload resume</p>
                            <p className="text-xs text-gray-400 mt-1">PDF, DOCX, or TXT (max 10MB)</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="text" className="mt-4">
                    <Textarea
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste your resume text here..."
                      rows={10}
                    />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Job Descriptions</CardTitle>
                    <CardDescription>Add job descriptions to match against</CardDescription>
                  </div>
                  <Button size="sm" onClick={handleAddJob}>
                    <Plus className="h-4 w-4 mr-1" /> Add
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {jobs.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No job descriptions added. The resume will be analyzed without job matching.
                  </p>
                ) : (
                  <div>
                    {jobs.map((job, index) => (
                      <JobDescriptionInput
                        key={index}
                        job={job}
                        index={index}
                        onChange={handleJobChange}
                        onRemove={handleRemoveJob}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <Button
              className="w-full"
              size="lg"
              onClick={handleAnalyze}
              disabled={isLoading || (!resumeFile && !resumeText.trim())}
            >
              {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</> : 'Analyze Resume'}
            </Button>

            {/* Explore Relevant Jobs Button */}
            {results && results.resume_analysis.keywords_found.length > 0 && (
              <Button
                className="w-full bg-green-600 hover:bg-green-700"
                size="lg"
                onClick={handleExploreJobs}
                disabled={isSearching}
              >
                {isSearching ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Searching...</> : <><Search className="mr-2 h-4 w-4" /> Explore Relevant Jobs</>}
              </Button>
            )}
          </div>

          <div className="md:col-span-2">
            {results ? (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-purple-500" />
                      Resume Scores
                    </CardTitle>
                    <CardDescription>{results.resume_analysis.candidate_name || 'Candidate'}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-6">
                      <div className="text-center p-2 sm:p-4 bg-blue-50 rounded-lg">
                        <p className="text-2xl sm:text-3xl font-bold text-blue-600">{results.resume_analysis.ats_score}</p>
                        <p className="text-xs sm:text-sm text-gray-600">ATS Score</p>
                        <p className="text-xs text-gray-400">Traditional</p>
                      </div>
                      
                      {aiResult && aiResult.ai_score !== undefined && aiResult.ai_score !== null ? (
                        <>
                          <div className="text-center p-2 sm:p-4 bg-purple-50 rounded-lg">
                            <p className="text-2xl sm:text-3xl font-bold text-purple-600">{aiResult.ai_score}</p>
                            <p className="text-xs sm:text-sm text-gray-600">AI Score</p>
                            <p className="text-xs text-gray-400">{aiResult.model_used || 'AI'}</p>
                          </div>
                          <div className="text-center p-2 sm:p-4 bg-green-50 rounded-lg">
                            <p className="text-2xl sm:text-3xl font-bold text-green-600">{aiResult.combined_score}</p>
                            <p className="text-xs sm:text-sm text-gray-600">Combined</p>
                            <p className="text-xs text-gray-400">Final Score</p>
                          </div>
                        </>
                      ) : (
                        <div className="col-span-2 sm:col-span-1 text-center p-2 sm:p-4 bg-gray-50 rounded-lg">
                          {isAILoading ? (
                            <div className="flex flex-col items-center">
                              <Loader2 className="h-6 w-6 animate-spin text-purple-500 mb-2" />
                              <p className="text-sm text-gray-500">Running AI analysis...</p>
                            </div>
                          ) : jobs.length === 0 ? (
                            <p className="text-sm text-gray-500">Add a job description for AI scoring</p>
                          ) : (
                            <p className="text-sm text-gray-500">AI analysis unavailable</p>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <p className="text-xl font-bold text-slate-600">{results.resume_analysis.formatting_score}</p>
                        <p className="text-sm text-gray-600">Formatting Score</p>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <p className="text-xl font-bold text-slate-600">{results.resume_analysis.keywords_found.length}</p>
                        <p className="text-sm text-gray-600">Keywords Found</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {aiResult && aiResult.ai_analysis && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-purple-500" />
                        AI Resume Analysis
                      </CardTitle>
                      <CardDescription>Powered by {aiResult.model_used || 'AI'}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {aiResult.ai_analysis.strengths && aiResult.ai_analysis.strengths.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-medium mb-2 flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            Strengths
                          </h4>
                          <ul className="space-y-1">
                            {aiResult.ai_analysis.strengths.map((strength, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm">
                                <span className="text-green-600">•</span>
                                <span className="text-gray-600">{strength}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {aiResult.ai_analysis.missing_skills && aiResult.ai_analysis.missing_skills.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-medium mb-2 flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-red-500" />
                            Missing Skills
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {aiResult.ai_analysis.missing_skills.map((skill, i) => (
                              <span key={i} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-red-100 text-red-800">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {aiResult.ai_analysis.suggestions && aiResult.ai_analysis.suggestions.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-medium mb-2 flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-orange-500" />
                            Suggestions
                          </h4>
                          <ul className="space-y-1">
                            {aiResult.ai_analysis.suggestions.map((suggestion, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm">
                                <span className="text-orange-600">•</span>
                                <span className="text-gray-600">{suggestion}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {aiResult.ai_analysis.extracted_skills && aiResult.ai_analysis.extracted_skills.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2">AI Extracted Skills</h4>
                          <div className="flex flex-wrap gap-2">
                            {aiResult.ai_analysis.extracted_skills.map((skill, i) => (
                              <span key={i} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="mt-4 border-t pt-4">
                        <button
                          onClick={() => setExpandedAI(!expandedAI)}
                          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
                        >
                          {expandedAI ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          {expandedAI ? 'Hide' : 'Show'} Detailed AI Analysis
                        </button>
                        
                        {expandedAI && aiResult.ai_analysis && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <pre className="text-xs text-gray-600 whitespace-pre-wrap">
                              {JSON.stringify(aiResult.ai_analysis, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle>Resume Analysis</CardTitle>
                    <CardDescription>Traditional ATS feedback and recommendations</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {results.resume_analysis.feedback.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-medium mb-2">Feedback</h4>
                        <div className="space-y-1">
                          {results.resume_analysis.feedback.map((fb, i) => (
                            <p key={i} className="text-sm text-gray-600">• {fb}</p>
                          ))}
                        </div>
                      </div>
                    )}

                    {results.resume_analysis.suggestions.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Improvement Suggestions</h4>
                        <ul className="space-y-2">
                          {results.resume_analysis.suggestions.map((suggestion, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <AlertCircle className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" />
                              <span className="text-gray-600">{suggestion}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {results.resume_analysis.keywords_found.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Detected Keywords</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {results.resume_analysis.keywords_found.map((keyword, i) => (
                          <span key={i} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-700">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {results.results.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Job Match Results</CardTitle>
                      <CardDescription>Matching resume against {results.results.length} job(s)</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {results.results.map((result, index) => (
                          <div key={index} className="border rounded-lg overflow-hidden">
                            <div
                              className="p-4 bg-gray-50 flex items-center justify-between cursor-pointer hover:bg-gray-100"
                              onClick={() => toggleJobExpanded(index)}
                            >
                              <div className="flex items-center gap-4">
                                <ScoreBadge score={result.ats_score} />
                                <div>
                                  <h4 className="font-medium">{result.job_title}</h4>
                                  <p className="text-sm text-gray-500">
                                    Match: {result.skill_match_score.toFixed(0)}% | Format: {result.formatting_score.toFixed(0)}%
                                  </p>
                                </div>
                              </div>
                              {expandedJobs.has(index) ? (
                                <ChevronUp className="h-5 w-5 text-gray-400" />
                              ) : (
                                <ChevronDown className="h-5 w-5 text-gray-400" />
                              )}
                            </div>

                            {expandedJobs.has(index) && (
                              <div className="p-4 border-t">
                                <div className="mb-4">
                                  <h5 className="font-medium mb-2"> Matched Keywords</h5>
                                  <div className="flex flex-wrap gap-1">
                                    {result.matched_keywords.map((kw, i) => (
                                      <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-green-100 text-green-800">
                                        {kw}
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                {result.missing_skills.length > 0 && (
                                  <div className="mb-4">
                                    <h5 className="font-medium mb-2">Missing Skills</h5>
                                    <div className="flex flex-wrap gap-1">
                                      {result.missing_skills.map((skill, i) => (
                                        <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-red-100 text-red-800">
                                          {skill}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <div className="p-3 bg-blue-50 rounded-lg">
                                  <p className="text-sm text-blue-800">
                                    <strong>Recommendation:</strong> {result.recommendation}
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <Card className="h-full flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                  <FileUp className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-600 mb-2">No Results Yet</h3>
                  <p className="text-sm text-gray-500 max-w-xs">
                    Upload a resume and optionally add job descriptions to see the analysis results.
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5 text-blue-500" />
                  Job Search
                </CardTitle>
                <CardDescription>
                  Search for jobs using ATS platforms or search engines
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="search-query">Job Title / Keywords</Label>
                    <Input
                      id="search-query"
                      placeholder="e.g., Software Engineer, Python, Machine Learning"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                  <div>
                    <Label htmlFor="search-location">Location</Label>
                    <Input
                      id="search-location"
                      placeholder="e.g., San Francisco, Remote, USA"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Label className="mr-2">Method:</Label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="searchMethod"
                      value="auto"
                      checked={searchMethod === 'auto'}
                      onChange={() => setSearchMethod('auto')}
                    />
                    <span className="text-sm">Auto (Best)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="searchMethod"
                      value="adzuna"
                      checked={searchMethod === 'adzuna'}
                      onChange={() => setSearchMethod('adzuna')}
                    />
                    <span className="text-sm">Adzuna API</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="searchMethod"
                      value="ats"
                      checked={searchMethod === 'ats'}
                      onChange={() => setSearchMethod('ats')}
                    />
                    <span className="text-sm">ATS Platforms</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="searchMethod"
                      value="search"
                      checked={searchMethod === 'search'}
                      onChange={() => setSearchMethod('search')}
                    />
                    <span className="text-sm">Search Engine</span>
                  </label>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3">
                  <div>
                    <Label className="text-xs">Job Type</Label>
                    <select 
                      className="w-full p-2 border rounded text-sm"
                      value={jobTypeFilter}
                      onChange={(e) => setJobTypeFilter(e.target.value)}
                    >
                      <option value="">All Types</option>
                      <option value="full-time">Full Time</option>
                      <option value="part-time">Part Time</option>
                      <option value="contract">Contract</option>
                      <option value="internship">Internship</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-xs">Experience</Label>
                    <select 
                      className="w-full p-2 border rounded text-sm"
                      value={experienceFilter}
                      onChange={(e) => setExperienceFilter(e.target.value)}
                    >
                      <option value="">All Levels</option>
                      <option value="entry">Entry Level</option>
                      <option value="mid">Mid Level</option>
                      <option value="senior">Senior</option>
                      <option value="internship">Internship</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-xs">Work Type</Label>
                    <select 
                      className="w-full p-2 border rounded text-sm"
                      value={workTypeFilter}
                      onChange={(e) => setWorkTypeFilter(e.target.value)}
                    >
                      <option value="">All Types</option>
                      <option value="remote">Remote</option>
                      <option value="onsite">Onsite</option>
                      <option value="hybrid">Hybrid</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-xs">Min Salary (LPA)</Label>
                    <Input
                      type="number"
                      placeholder="e.g., 5"
                      value={salaryMin || ''}
                      onChange={(e) => setSalaryMin(e.target.value ? parseInt(e.target.value) : undefined)}
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Max Salary (LPA)</Label>
                    <Input
                      type="number"
                      placeholder="e.g., 20"
                      value={salaryMax || ''}
                      onChange={(e) => setSalaryMax(e.target.value ? parseInt(e.target.value) : undefined)}
                      className="text-sm"
                    />
                  </div>
                </div>

                <Button
                  onClick={handleSearch}
                  disabled={isSearching || !searchQuery.trim()}
                  className="w-full"
                >
                  {isSearching ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Searching...</>
                  ) : (
                    <><Search className="mr-2 h-4 w-4" /> Search Jobs</>
                  )}
                </Button>
              </CardContent>
            </Card>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {searchResults.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Search Results</CardTitle>
                  <CardDescription>
                    Found {searchResults.length} jobs
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 sm:space-y-4">
                    {searchResults.map((job, index) => (
                      <div key={index} className="border rounded-lg p-3 sm:p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-medium text-base sm:text-lg truncate">{job.title}</h4>
                              {job.relevance_score && (
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                  job.relevance_score >= 80 ? 'bg-green-100 text-green-800' :
                                  job.relevance_score >= 60 ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {job.relevance_score}% Match
                                </span>
                              )}
                            </div>
                            <p className="text-gray-600">{job.company}</p>
                            <p className="text-sm text-gray-500 flex items-center gap-2 mt-1 flex-wrap">
                              <span className="flex items-center gap-1">
                                <span>📍</span> {job.location}
                              </span>
                              {job.job_type && (
                                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded">
                                  {job.job_type}
                                </span>
                              )}
                              {job.work_type && (
                                <span className={`px-2 py-0.5 rounded text-xs ${
                                  job.work_type === 'remote' ? 'bg-purple-100 text-purple-800' :
                                  job.work_type === 'hybrid' ? 'bg-orange-100 text-orange-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {job.work_type}
                                </span>
                              )}
                              <span className="bg-gray-100 text-gray-800 text-xs px-2 py-0.5 rounded">
                                {job.source}
                              </span>
                            </p>
                            {(job.salary_min || job.salary_max) && (
                              <p className="text-sm text-green-600 mt-1">
                                💰 {job.salary_min ? `${job.salary_min}L` : ''}{job.salary_min && job.salary_max ? ' - ' : ''}{job.salary_max ? `${job.salary_max}L` : ''} PA
                              </p>
                            )}
                          </div>
                          <a
                            href={job.apply_link || job.link || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-blue-600 hover:text-blue-800 sm:ml-2 text-sm self-end sm:self-center"
                          >
                            <ExternalLink className="h-4 w-4" />
                            <span>Apply</span>
                          </a>
                        </div>
                        {job.description && (
                          <p className="text-sm text-gray-500 mt-2 line-clamp-2">{job.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {!isSearching && searchResults.length === 0 && !error && (
              <Card className="h-full flex items-center justify-center min-h-[300px]">
                <div className="text-center">
                  <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-600 mb-2">Search for Jobs</h3>
                  <p className="text-sm text-gray-500 max-w-xs">
                    Enter a job title and location to search for open positions using ATS platforms or search engines.
                  </p>
                </div>
              </Card>
            )}
          </div>
        )}

        {mainTab === 'interview' && (
          <InterviewPage 
            resumeText={resumeText} 
            currentSkills={results?.resume_analysis?.keywords_found || []} 
          />
        )}
      </main>
      
      {/* Footer */}
      <footer className="text-center py-4 text-gray-500 text-sm">
        Built by Vijay Jangid
      </footer>
    </div>
  )
}

export default App
