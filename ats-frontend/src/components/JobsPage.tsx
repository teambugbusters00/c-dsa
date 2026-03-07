import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';

// API Base URL - change port if needed
const API_BASE = 'https://jarvisemitra-RESUEMESEARCHANDBENDSEARCH.hf.space';

// Sample jobs for demonstration (when API fails)
const SAMPLE_JOBS = [
  {
    title: "Senior Python Developer",
    company: "Tech Innovators Pvt Ltd",
    location: "Bangalore, Karnataka",
    salary_min: 15,
    salary_max: 25,
    job_type: "full-time",
    work_type: "hybrid",
    description: "We are looking for a Senior Python Developer to join our team...",
    apply_link: "https://example.com/apply/python-dev",
    skills: ["Python", "Django", "FastAPI", "PostgreSQL", "AWS"],
    posted_date: "2024-01-15",
    source: "Demo"
  },
  {
    title: "Full Stack Developer",
    company: "StartupHub India",
    location: "Remote",
    salary_min: 12,
    salary_max: 20,
    job_type: "full-time",
    work_type: "remote",
    description: "Join our growing startup as a Full Stack Developer...",
    apply_link: "https://example.com/apply/fullstack",
    skills: ["React", "Node.js", "TypeScript", "MongoDB", "Docker"],
    posted_date: "2024-01-14",
    source: "Demo"
  },
  {
    title: "Machine Learning Engineer",
    company: "AI Solutions Inc",
    location: "Hyderabad, Telangana",
    salary_min: 18,
    salary_max: 30,
    job_type: "full-time",
    work_type: "onsite",
    description: "Looking for an ML Engineer to build intelligent systems...",
    apply_link: "https://example.com/apply/ml-engineer",
    skills: ["Python", "TensorFlow", "PyTorch", "Machine Learning", "NLP"],
    posted_date: "2024-01-13",
    source: "Demo"
  },
  {
    title: "DevOps Engineer",
    company: "CloudTech Systems",
    location: "Pune, Maharashtra",
    salary_min: 14,
    salary_max: 22,
    job_type: "full-time",
    work_type: "hybrid",
    description: "Seeking a DevOps Engineer to manage cloud infrastructure...",
    apply_link: "https://example.com/apply/devops",
    skills: ["AWS", "Kubernetes", "Docker", "Jenkins", "Terraform"],
    posted_date: "2024-01-12",
    source: "Demo"
  },
  {
    title: "Data Scientist",
    company: "DataDriven Analytics",
    location: "Mumbai, Maharashtra",
    salary_min: 16,
    salary_max: 28,
    job_type: "full-time",
    work_type: "onsite",
    description: "Join our data science team to derive insights...",
    apply_link: "https://example.com/apply/data-scientist",
    skills: ["Python", "R", "Machine Learning", "SQL", "Tableau"],
    posted_date: "2024-01-11",
    source: "Demo"
  },
  {
    title: "Frontend Developer",
    company: "WebCraft Studios",
    location: "Delhi, NCR",
    salary_min: 8,
    salary_max: 15,
    job_type: "full-time",
    work_type: "remote",
    description: "Looking for a creative Frontend Developer...",
    apply_link: "https://example.com/apply/frontend",
    skills: ["React", "Vue.js", "JavaScript", "CSS", "HTML"],
    posted_date: "2024-01-10",
    source: "Demo"
  },
  {
    title: "Backend Developer",
    company: "APIFirst Solutions",
    location: "Chennai, Tamil Nadu",
    salary_min: 10,
    salary_max: 18,
    job_type: "full-time",
    work_type: "onsite",
    description: "Build robust APIs and backend services...",
    apply_link: "https://example.com/apply/backend",
    skills: ["Node.js", "Python", "Java", "PostgreSQL", "Redis"],
    posted_date: "2024-01-09",
    source: "Demo"
  },
  {
    title: "Software Engineer Intern",
    company: "GrowthStart Technologies",
    location: "Bangalore, Karnataka",
    salary_min: 3,
    salary_max: 5,
    job_type: "internship",
    work_type: "onsite",
    description: "Internship opportunity for engineering students...",
    apply_link: "https://example.com/apply/intern",
    skills: ["Python", "Java", "C++", "Data Structures"],
    posted_date: "2024-01-08",
    source: "Demo"
  }
];

interface Job {
  title: string;
  company: string;
  location: string;
  salary_min?: number;
  salary_max?: number;
  job_type?: string;
  work_type?: string;
  description?: string;
  apply_link?: string;
  skills?: string[];
  posted_date?: string;
  source?: string;
  relevance_score?: number;
}

export default function JobsPage() {
  const [activeTab, setActiveTab] = useState('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Filters
  const [jobTypeFilter, setJobTypeFilter] = useState('');
  const [workTypeFilter, setWorkTypeFilter] = useState('');
  const [salaryMin, setSalaryMin] = useState<number | undefined>();
  const [salaryMax, setSalaryMax] = useState<number | undefined>();

  // Explore based on resume
  const [exploreSkills, setExploreSkills] = useState('');
  const [exploreLocation, setExploreLocation] = useState('');
  const [exploreLoading, setExploreLoading] = useState(false);
  const [exploreError, setExploreError] = useState('');

  const searchJobs = async () => {
    if (!searchQuery.trim()) {
      setError('Please enter a job title or keyword');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_BASE}/api/jobs/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchQuery,
          location: location || undefined,
          job_type: jobTypeFilter || undefined,
          work_type: workTypeFilter || undefined,
          salary_min: salaryMin,
          salary_max: salaryMax,
        }),
      });

      const data = await response.json();
      
      if (data.jobs && data.jobs.length > 0) {
        setJobs(data.jobs);
        setSuccess(`Found ${data.total_found} jobs!`);
      } else {
        // Use sample jobs as fallback
        const filtered = filterSampleJobs(searchQuery, location);
        setJobs(filtered);
        setSuccess(`Showing ${filtered.length} demo jobs (API unavailable)`);
      }
    } catch (err) {
      console.error('Job search error:', err);
      // Use sample jobs on error
      const filtered = filterSampleJobs(searchQuery, location);
      setJobs(filtered);
      setSuccess(`Showing ${filtered.length} demo jobs`);
    } finally {
      setLoading(false);
    }
  };

  const filterSampleJobs = (query: string, loc: string): Job[] => {
    const queryLower = query.toLowerCase();
    const locLower = loc.toLowerCase();
    
    return SAMPLE_JOBS.filter(job => {
      const matchesQuery = job.title.toLowerCase().includes(queryLower) ||
        job.skills?.some(s => s.toLowerCase().includes(queryLower)) ||
        job.description?.toLowerCase().includes(queryLower);
      
      const matchesLoc = !loc || job.location.toLowerCase().includes(locLower);
      
      return matchesQuery && matchesLoc;
    });
  };

  const exploreJobsBasedOnSkills = async () => {
    if (!exploreSkills.trim()) {
      setExploreError('Please enter your skills (comma-separated)');
      return;
    }

    setExploreLoading(true);
    setExploreError('');

    try {
      const skills = exploreSkills.split(',').map(s => s.trim()).filter(s => s);
      
      const response = await fetch(`${API_BASE}/api/jobs/explore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skills: skills,
          location: exploreLocation || undefined,
        }),
      });

      const data = await response.json();
      
      if (data.jobs && data.jobs.length > 0) {
        setJobs(data.jobs);
        setSuccess(`Found ${data.total_found} relevant jobs!`);
      } else {
        // Use sample jobs with relevance scoring
        const scored = SAMPLE_JOBS.map(job => ({
          ...job,
          relevance_score: calculateRelevance(job, skills)
        })).sort((a, b) => (b.relevance_score || 0) - (a.relevance_score || 0));
        
        setJobs(scored.slice(0, 10));
        setSuccess(`Showing ${Math.min(scored.length, 10)} demo jobs matched to your skills`);
      }
    } catch (err) {
      console.error('Explore jobs error:', err);
      // Use sample jobs with relevance scoring
      const skills = exploreSkills.split(',').map(s => s.trim()).filter(s => s);
      const scored = SAMPLE_JOBS.map(job => ({
        ...job,
        relevance_score: calculateRelevance(job, skills)
      })).sort((a, b) => (b.relevance_score || 0) - (a.relevance_score || 0));
      
      setJobs(scored.slice(0, 10));
      setSuccess(`Showing ${Math.min(scored.length, 10)} demo jobs matched to your skills`);
    } finally {
      setExploreLoading(false);
    }
  };

  const calculateRelevance = (job: Job, userSkills: string[]): number => {
    if (!userSkills.length || !job.skills) return 50;
    
    let score = 50;
    const jobSkillsLower = job.skills.map(s => s.toLowerCase());
    
    for (const skill of userSkills) {
      if (jobSkillsLower.some(js => js.includes(skill.toLowerCase()))) {
        score += 15;
      }
    }
    
    return Math.min(score, 100);
  };

  const getJobTypeColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'full-time': return 'bg-green-500';
      case 'part-time': return 'bg-blue-500';
      case 'contract': return 'bg-orange-500';
      case 'internship': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getWorkTypeColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'remote': return 'bg-indigo-500';
      case 'hybrid': return 'bg-teal-500';
      case 'onsite': return 'bg-amber-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Job Search</h1>
        <p className="text-gray-600">Find your dream job based on your skills and preferences</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="search">Search Jobs</TabsTrigger>
          <TabsTrigger value="explore">Explore Based on Skills</TabsTrigger>
        </TabsList>

        <TabsContent value="search">
          <Card>
            <CardHeader>
              <CardTitle>Search for Jobs</CardTitle>
              <CardDescription>Enter job title, keywords, or company name</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="search">Job Title / Keywords</Label>
                    <Input
                      id="search"
                      placeholder="e.g., Python Developer, Machine Learning, React"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && searchJobs()}
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      placeholder="e.g., Bangalore, Remote, Hyderabad"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && searchJobs()}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="jobType">Job Type</Label>
                    <select
                      id="jobType"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                    <Label htmlFor="workType">Work Type</Label>
                    <select
                      id="workType"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      value={workTypeFilter}
                      onChange={(e) => setWorkTypeFilter(e.target.value)}
                    >
                      <option value="">All</option>
                      <option value="remote">Remote</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="onsite">On-site</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="salary">Salary Range (LPA)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={salaryMin || ''}
                        onChange={(e) => setSalaryMin(e.target.value ? parseInt(e.target.value) : undefined)}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={salaryMax || ''}
                        onChange={(e) => setSalaryMax(e.target.value ? parseInt(e.target.value) : undefined)}
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={searchJobs} disabled={loading}>
                  {loading ? 'Searching...' : 'Search Jobs'}
                </Button>

                {error && <p className="text-red-500 text-sm">{error}</p>}
                {success && <p className="text-green-500 text-sm">{success}</p>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="explore">
          <Card>
            <CardHeader>
              <CardTitle>Explore Relevant Jobs</CardTitle>
              <CardDescription>Enter your skills and we'll find matching jobs for you</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="skills">Your Skills (comma-separated)</Label>
                  <Textarea
                    id="skills"
                    placeholder="e.g., Python, React, Machine Learning, AWS, Docker"
                    value={exploreSkills}
                    onChange={(e) => setExploreSkills(e.target.value)}
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="exploreLocation">Preferred Location</Label>
                  <Input
                    id="exploreLocation"
                    placeholder="e.g., Bangalore, Remote, Mumbai"
                    value={exploreLocation}
                    onChange={(e) => setExploreLocation(e.target.value)}
                  />
                </div>

                <Button onClick={exploreJobsBasedOnSkills} disabled={exploreLoading}>
                  {exploreLoading ? 'Finding Jobs...' : 'Find Relevant Jobs'}
                </Button>

                {exploreError && <p className="text-red-500 text-sm">{exploreError}</p>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Results */}
      {jobs.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">
            {jobs.length} Job{jobs.length !== 1 ? 's' : ''} Found
          </h2>
          
          <div className="grid gap-4">
            {jobs.map((job, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-lg">{job.title}</h3>
                      <p className="text-gray-600">{job.company}</p>
                    </div>
                    {job.relevance_score !== undefined && (
                      <div className="text-right">
                        <span className="text-lg font-bold text-green-600">{job.relevance_score}%</span>
                        <p className="text-xs text-gray-500">Match</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge className={getJobTypeColor(job.job_type || '')}>
                      {job.job_type || 'Full-time'}
                    </Badge>
                    <Badge className={getWorkTypeColor(job.work_type || '')}>
                      {job.work_type || 'On-site'}
                    </Badge>
                    <Badge variant="outline">{job.location}</Badge>
                    {job.salary_min && job.salary_max && (
                      <Badge variant="outline">
                        ₹{job.salary_min}-{job.salary_max} LPA
                      </Badge>
                    )}
                    {job.source && <Badge variant="secondary">{job.source}</Badge>}
                  </div>

                  {job.skills && job.skills.length > 0 && (
                    <div className="mb-3">
                      <p className="text-sm text-gray-500 mb-1">Required Skills:</p>
                      <div className="flex flex-wrap gap-1">
                        {job.skills.map((skill, i) => (
                          <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {job.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{job.description}</p>
                  )}

                  <div className="flex justify-between items-center">
                    {job.posted_date && (
                      <p className="text-xs text-gray-500">Posted: {job.posted_date}</p>
                    )}
                    <Button asChild size="sm">
                      <a href={job.apply_link || '#'} target="_blank" rel="noopener noreferrer">
                        Apply Now
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
