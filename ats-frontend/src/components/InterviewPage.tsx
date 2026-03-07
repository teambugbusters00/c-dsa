import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Play, 
  Pause, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Brain, 
  Code, 
  Mic, 
  MicOff,
  ChevronRight,
  ChevronLeft,
  Target,
  TrendingUp,
  AlertCircle,
  Send,
  Sparkles,
  User,
  FileText,
  Building
} from 'lucide-react'

// Types
interface InterviewQuestion {
  id: number
  skill: string
  question: string
  type: 'conceptual' | 'technical' | 'behavioral' | 'coding' | 'system-design'
  difficulty: 'easy' | 'medium' | 'hard'
  expected_keywords: string[]
  sample_answer?: string
}

interface InterviewAnswer {
  question_id: number
  answer: string
  timestamp: number
}

interface InterviewSession {
  id: string
  resume_text: string
  job_role: string
  skills: string[]
  questions: InterviewQuestion[]
  answers: InterviewAnswer[]
  current_question_index: number
  start_time: number
  end_time?: number
  scores: InterviewScore[]
}

interface InterviewScore {
  question_id: number
  score: number
  feedback: string
  keywords_found: string[]
  keywords_missing: string[]
}

// API Functions
const API_BASE = 'https://jarvisemitra-RESUEMESEARCHANDBENDSEARCH.hf.space'

async function startInterview(resumeText: string, jobRole: string, skills: string[]): Promise<InterviewSession> {
  const response = await fetch(`${API_BASE}/api/interview/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      resume_text: resumeText,
      job_role: jobRole,
      skills: skills
    }),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Failed to start interview')
  }
  
  return response.json()
}

async function submitAnswer(sessionId: string, questionId: number, answer: string): Promise<InterviewScore> {
  const response = await fetch(`${API_BASE}/api/interview/answer`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      session_id: sessionId,
      question_id: questionId,
      answer: answer
    }),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Failed to submit answer')
  }
  
  return response.json()
}

async function getInterviewResult(sessionId: string): Promise<any> {
  const response = await fetch(`${API_BASE}/api/interview/result/${sessionId}`)
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Failed to get interview result')
  }
  
  return response.json()
}

// Sample questions for demo (when API not available)
const sampleQuestions: InterviewQuestion[] = [
  {
    id: 1,
    skill: 'Python',
    question: 'Explain the difference between a list and a tuple in Python. When would you use each?',
    type: 'conceptual',
    difficulty: 'easy',
    expected_keywords: ['mutable', 'immutable', 'hashable', 'append', 'list', 'tuple']
  },
  {
    id: 2,
    skill: 'Machine Learning',
    question: 'What is overfitting in machine learning? How can you prevent it?',
    type: 'conceptual',
    difficulty: 'medium',
    expected_keywords: ['overfitting', 'underfitting', 'cross-validation', 'regularization', 'training data', 'test data']
  },
  {
    id: 3,
    skill: 'Data Structures',
    question: 'Implement a function to find the middle element of a linked list.',
    type: 'coding',
    difficulty: 'medium',
    expected_keywords: ['linked list', 'two pointers', 'slow fast', 'O(n)', 'traverse']
  },
  {
    id: 4,
    skill: 'System Design',
    question: 'Design a URL shortening service like bit.ly. What are the key components and how would you handle high traffic?',
    type: 'system-design',
    difficulty: 'hard',
    expected_keywords: ['hash', 'database', 'cache', 'load balancer', 'API', 'redirection', 'unique ID']
  },
  {
    id: 5,
    skill: 'Behavioral',
    question: 'Tell me about a time when you had to work with a difficult team member. How did you handle it?',
    type: 'behavioral',
    difficulty: 'easy',
    expected_keywords: ['communication', 'conflict', 'resolution', 'teamwork', 'problem-solving']
  }
]

// Demo function for when API is not available
function evaluateAnswerDemo(answer: string, question: InterviewQuestion): InterviewScore {
  const answerLower = answer.toLowerCase()
  const keywordsFound = question.expected_keywords.filter(keyword => 
    answerLower.includes(keyword.toLowerCase())
  )
  const keywordsMissing = question.expected_keywords.filter(keyword => 
    !answerLower.includes(keyword.toLowerCase())
  )
  
  // Calculate score based on keywords found
  const score = Math.round((keywordsFound.length / question.expected_keywords.length) * 100)
  
  return {
    question_id: question.id,
    score: Math.min(score, 100),
    feedback: score >= 70 
      ? 'Good answer! You covered most key points.' 
      : score >= 40 
        ? 'Decent answer but missing some important concepts.' 
        : 'Consider adding more details about the core concepts.',
    keywords_found: keywordsFound,
    keywords_missing: keywordsMissing
  }
}

export default function InterviewPage({ resumeText, currentSkills }: { resumeText?: string, currentSkills?: string[] }) {
  const [step, setStep] = useState<'setup' | 'interview' | 'results'>('setup')
  const [jobRole, setJobRole] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [answers, setAnswers] = useState<InterviewAnswer[]>([])
  const [scores, setScores] = useState<InterviewScore[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes per question
  const [sessionId, setSessionId] = useState('')
  const [skills, setSkills] = useState<string[]>(currentSkills || [])
  const [questions, setQuestions] = useState<InterviewQuestion[]>([])
  const [showFeedback, setShowFeedback] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const [transcript, setTranscript] = useState('')

  // Timer effect
  useEffect(() => {
    if (step === 'interview' && timeLeft > 0 && !isLoading) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000)
      return () => clearInterval(timer)
    }
  }, [step, timeLeft, isLoading])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleStartInterview = async () => {
    if (!jobRole.trim()) return
    
    setIsLoading(true)
    try {
      // Try to start interview with API
      const session = await startInterview(resumeText || '', jobRole, skills)
      setSessionId(session.id)
      setQuestions(session.questions)
    } catch (error) {
      // Fallback to demo mode
      console.log('Using demo mode for interview')
      setSessionId('demo-session')
      setQuestions(sampleQuestions)
    } finally {
      setIsLoading(false)
      setStep('interview')
      setCurrentQuestionIndex(0)
      setTimeLeft(300)
    }
  }

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return
    
    setIsLoading(true)
    const currentQuestion = questions[currentQuestionIndex]
    
    try {
      let result: InterviewScore
      
      if (sessionId === 'demo-session') {
        // Demo mode
        result = evaluateAnswerDemo(answer, currentQuestion)
      } else {
        // API mode
        result = await submitAnswer(sessionId, currentQuestion.id, answer)
      }
      
      setScores([...scores, result])
      setAnswers([...answers, { 
        question_id: currentQuestion.id, 
        answer, 
        timestamp: Date.now() 
      }])
      setShowFeedback(true)
    } catch (error) {
      console.error('Error submitting answer:', error)
      // Demo fallback
      const result = evaluateAnswerDemo(answer, currentQuestion)
      setScores([...scores, result])
      setAnswers([...answers, { 
        question_id: currentQuestion.id, 
        answer, 
        timestamp: Date.now() 
      }])
      setShowFeedback(true)
    } finally {
      setIsLoading(false)
    }
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setAnswer('')
      setTimeLeft(300)
      setShowFeedback(false)
    } else {
      setStep('results')
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
      setTimeLeft(300)
      setShowFeedback(false)
    }
  }

  const handleRestart = () => {
    setStep('setup')
    setJobRole('')
    setCurrentQuestionIndex(0)
    setAnswer('')
    setAnswers([])
    setScores([])
    setTimeLeft(300)
    setShowFeedback(false)
    setSessionId('')
  }

  const toggleVoiceRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop()
      setIsRecording(false)
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        const mediaRecorder = new MediaRecorder(stream)
        mediaRecorderRef.current = mediaRecorder
        
        mediaRecorder.ondataavailable = (event) => {
          // In a real implementation, send audio to speech-to-text service
          // For demo, we'll just show a placeholder
          console.log('Audio data available')
        }
        
        mediaRecorder.start()
        setIsRecording(true)
      } catch (error) {
        console.error('Error accessing microphone:', error)
        alert('Could not access microphone. Please check permissions.')
      }
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getQuestionTypeIcon = (type: string) => {
    switch (type) {
      case 'coding': return <Code className="h-4 w-4" />
      case 'system-design': return <Building className="h-4 w-4" />
      case 'behavioral': return <User className="h-4 w-4" />
      default: return <Brain className="h-4 w-4" />
    }
  }

  // Calculate overall score
  const overallScore = scores.length > 0 
    ? Math.round(scores.reduce((acc, s) => acc + s.score, 0) / scores.length)
    : 0

  // Setup Step
  if (step === 'setup') {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-purple-600" />
              AI-Powered Interview Practice
            </CardTitle>
            <CardDescription>
              Practice interviews with AI-generated questions based on your resume skills
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Resume Info */}
            {resumeText && (
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h4 className="font-medium text-purple-900 flex items-center gap-2">
                  <FileText className="h-4 w-4" /> Your Resume Loaded
                </h4>
                <p className="text-sm text-purple-700 mt-1">
                  {skills.length > 0 
                    ? `Skills detected: ${skills.slice(0, 5).join(', ')}${skills.length > 5 ? '...' : ''}`
                    : 'Resume uploaded - AI will generate relevant questions'}
                </p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <Label htmlFor="job-role">Target Job Role</Label>
                <Input
                  id="job-role"
                  placeholder="e.g., Machine Learning Engineer, Software Developer"
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  The AI will generate questions specific to this role
                </p>
              </div>

              <div>
                <Label>Skills to Focus On</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {skills.length > 0 ? (
                    skills.map((skill, index) => (
                      <span 
                        key={index} 
                        className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">
                      Upload your resume to auto-detect skills, or they'll be generated based on job role
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <Card className="bg-gray-50">
                  <CardContent className="pt-4 text-center">
                    <Target className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                    <h4 className="font-medium">Adaptive Questions</h4>
                    <p className="text-xs text-gray-500 mt-1">Questions based on your skills</p>
                  </CardContent>
                </Card>
                <Card className="bg-gray-50">
                  <CardContent className="pt-4 text-center">
                    <Brain className="h-8 w-8 mx-auto text-purple-600 mb-2" />
                    <h4 className="font-medium">AI Evaluation</h4>
                    <p className="text-xs text-gray-500 mt-1">Instant feedback on answers</p>
                  </CardContent>
                </Card>
                <Card className="bg-gray-50">
                  <CardContent className="pt-4 text-center">
                    <TrendingUp className="h-8 w-8 mx-auto text-green-600 mb-2" />
                    <h4 className="font-medium">Track Progress</h4>
                    <p className="text-xs text-gray-500 mt-1">Improve over time</p>
                  </CardContent>
                </Card>
              </div>

              <Button 
                onClick={handleStartInterview}
                disabled={!jobRole.trim() || isLoading}
                className="w-full mt-6"
                size="lg"
              >
                {isLoading ? (
                  <>Preparing Interview...</>
                ) : (
                  <><Play className="mr-2 h-5 w-5" /> Start Interview</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Interview Step
  if (step === 'interview') {
    const currentQuestion = questions[currentQuestionIndex]
    const currentScore = scores.find(s => s.question_id === currentQuestion?.id)

    return (
      <div className="max-w-4xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <div className={`flex items-center gap-2 ${timeLeft < 60 ? 'text-red-600' : 'text-gray-600'}`}>
              <Clock className="h-4 w-4" />
              <span className="font-mono">{formatTime(timeLeft)}</span>
            </div>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-purple-600 transition-all duration-300"
              style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getQuestionTypeIcon(currentQuestion.type)}
                <div>
                  <CardTitle className="text-lg">{currentQuestion.skill}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${getDifficultyColor(currentQuestion.difficulty)}`}>
                      {currentQuestion.difficulty}
                    </span>
                    <span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700">
                      {currentQuestion.type}
                    </span>
                  </CardDescription>
                </div>
              </div>
              {currentScore && (
                <div className={`text-2xl font-bold ${currentScore.score >= 70 ? 'text-green-600' : currentScore.score >= 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {currentScore.score}%
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Question */}
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <h3 className="text-lg font-medium text-purple-900">{currentQuestion.question}</h3>
            </div>

            {/* Answer Input */}
            {!showFeedback ? (
              <div className="space-y-4">
                <Textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your answer here... (Use microphone for voice input)"
                  rows={8}
                  className="text-base"
                />
                
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={toggleVoiceRecording}
                      className={isRecording ? 'bg-red-100 text-red-600' : ''}
                    >
                      {isRecording ? <MicOff className="h-4 w-4 mr-2" /> : <Mic className="h-4 w-4 mr-2" />}
                      {isRecording ? 'Stop Recording' : 'Voice Input'}
                    </Button>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={handlePreviousQuestion}
                      disabled={currentQuestionIndex === 0}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                    </Button>
                    <Button
                      onClick={handleSubmitAnswer}
                      disabled={!answer.trim() || isLoading}
                    >
                      {isLoading ? 'Evaluating...' : <><Send className="h-4 w-4 mr-1" /> Submit Answer</>}
                    </Button>
                  </div>
                </div>

                {/* Hint */}
                <div className="text-xs text-gray-500 flex items-center gap-2">
                  <AlertCircle className="h-3 w-3" />
                  Tip: Include key technical terms in your answer for better scoring
                </div>
              </div>
            ) : (
              // Feedback Section
              <div className="space-y-4">
                {/* Score */}
                <div className={`p-4 rounded-lg ${currentScore?.score >= 70 ? 'bg-green-50 border border-green-200' : currentScore?.score >= 40 ? 'bg-yellow-50 border border-yellow-200' : 'bg-red-50 border border-red-200'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {currentScore?.score >= 70 ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : currentScore?.score >= 40 ? (
                      <AlertCircle className="h-5 w-5 text-yellow-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                    <span className="font-medium">
                      {currentScore?.score >= 70 ? 'Great Answer!' : currentScore?.score >= 40 ? 'Good Effort!' : 'Needs Improvement'}
                    </span>
                  </div>
                  <p className="text-sm">{currentScore?.feedback}</p>
                </div>

                {/* Keywords */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-green-700 mb-2">✓ Keywords Found</h4>
                    <div className="flex flex-wrap gap-1">
                      {currentScore?.keywords_found.map((kw, i) => (
                        <span key={i} className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-red-700 mb-2">✗ Keywords Missing</h4>
                    <div className="flex flex-wrap gap-1">
                      {currentScore?.keywords_missing.map((kw, i) => (
                        <span key={i} className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleNextQuestion}
                  className="w-full"
                  size="lg"
                >
                  {currentQuestionIndex < questions.length - 1 ? (
                    <>Next Question <ChevronRight className="ml-2 h-5 w-5" /></>
                  ) : (
                    <>View Final Results <Sparkles className="ml-2 h-5 w-5" /></>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Question Navigator */}
        <div className="mt-4 flex flex-wrap gap-2 justify-center">
          {questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => {
                setCurrentQuestionIndex(i)
                setShowFeedback(!!scores.find(s => s.question_id === q.id))
                setAnswer(answers.find(a => a.question_id === q.id)?.answer || '')
              }}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                i === currentQuestionIndex 
                  ? 'bg-purple-600 text-white' 
                  : scores.find(s => s.question_id === q.id)
                    ? scores.find(s => s.question_id === q.id)!.score >= 70
                      ? 'bg-green-100 text-green-700'
                      : scores.find(s => s.question_id === q.id)!.score >= 40
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Results Step
  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-purple-600" />
            Interview Complete!
          </CardTitle>
          <CardDescription>
            Here's your performance summary
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Overall Score */}
          <div className="text-center p-8 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
            <div className={`text-6xl font-bold mb-2 ${
              overallScore >= 70 ? 'text-green-600' : overallScore >= 40 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {overallScore}%
            </div>
            <p className="text-lg text-gray-700">
              {overallScore >= 70 
                ? 'Excellent performance! You\'re well prepared.' 
                : overallScore >= 40 
                  ? 'Good effort! Keep practicing to improve.' 
                  : 'Keep practicing! Review the topics you struggled with.'}
            </p>
          </div>

          {/* Score Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scores.map((score, i) => {
              const question = questions.find(q => q.id === score.question_id)
              return (
                <Card key={score.question_id} className="bg-gray-50">
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{question?.skill}</span>
                      <span className={`font-bold ${
                        score.score >= 70 ? 'text-green-600' : score.score >= 40 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {score.score}%
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2">{question?.question}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Skills to Improve */}
          <div className="p-4 bg-red-50 rounded-lg border border-red-200">
            <h4 className="font-medium text-red-900 mb-2">Areas to Improve</h4>
            <div className="flex flex-wrap gap-2">
              {scores
                .filter(s => s.score < 70)
                .flatMap(s => s.keywords_missing)
                .slice(0, 10)
                .map((kw, i) => (
                  <span key={i} className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                    {kw}
                  </span>
                ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button onClick={handleRestart} variant="outline" className="flex-1">
              <Play className="mr-2 h-4 w-4" /> Practice Again
            </Button>
            <Button className="flex-1">
              <FileText className="mr-2 h-4 w-4" /> Download Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
