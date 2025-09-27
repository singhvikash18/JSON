import React, { useState, useEffect } from 'react';
import { Copy, Check, Trash2, FileText, Zap, Code, ChevronDown, ChevronUp } from 'lucide-react';

interface ParsedPrompt {
  role?: string;
  content: string;
  parameters?: {
    temperature?: number;
    language?: string;
    max_tokens?: number;
    top_p?: number;
  };
  metadata?: {
    category?: string;
    complexity?: string;
    estimated_tokens?: number;
  };
}

const EXAMPLE_PROMPTS = [
  {
    title: "Creative Writing",
    prompt: "Write a short story about a robot learning to paint. Make it emotional and thought-provoking. Use vivid imagery and focus on the robot's internal journey."
  },
  {
    title: "Code Review",
    prompt: "Review this JavaScript code for performance issues and suggest improvements. Focus on memory usage, algorithmic complexity, and best practices."
  },
  {
    title: "Data Analysis",
    prompt: "Analyze the quarterly sales data and provide insights on trends, seasonal patterns, and recommendations for the next quarter. Include visualizations if possible."
  },
  {
    title: "System Prompt",
    prompt: "You are a helpful AI assistant specialized in web development. You provide clear, concise answers and always include practical examples. When explaining code, break it down step by step."
  },
  {
    title: "Marketing Copy",
    prompt: "Create compelling marketing copy for a new eco-friendly water bottle. Target environmentally conscious millennials. Include a catchy headline, key benefits, and a call-to-action."
  },
  {
    title: "Technical Documentation",
    prompt: "Write comprehensive API documentation for a REST endpoint that handles user authentication. Include request/response examples, error codes, and security considerations."
  },
  {
    title: "Educational Content",
    prompt: "Explain quantum computing to a high school student. Use analogies and simple language while maintaining scientific accuracy. Include real-world applications."
  },
  {
    title: "Business Strategy",
    prompt: "Develop a go-to-market strategy for a B2B SaaS product targeting small businesses. Include pricing models, customer acquisition channels, and competitive analysis."
  },
  {
    title: "Creative Brainstorming",
    prompt: "Generate 10 innovative app ideas that solve everyday problems using AI. Focus on mobile-first solutions with clear value propositions and target audiences."
  },
  {
    title: "Code Generation",
    prompt: "Create a Python function that implements a binary search algorithm. Include proper error handling, type hints, and comprehensive docstrings with examples."
  },
  {
    title: "Content Summarization",
    prompt: "Summarize this 50-page research paper on climate change impacts. Extract key findings, methodology, and actionable recommendations in 3 paragraphs."
  },
  {
    title: "Language Translation",
    prompt: "Translate this business email from English to Spanish, maintaining professional tone and cultural appropriateness. Preserve formatting and key terminology."
  },
  {
    title: "Problem Solving",
    prompt: "Help me debug this React component that's causing memory leaks. Analyze the code, identify potential issues, and provide optimized solutions with explanations."
  },
  {
    title: "Recipe Creation",
    prompt: "Create a healthy dinner recipe for 4 people using seasonal vegetables. Include prep time, cooking instructions, nutritional information, and ingredient substitutions."
  },
  {
    title: "Interview Preparation",
    prompt: "Generate 15 technical interview questions for a senior frontend developer position. Include questions on React, JavaScript, performance optimization, and system design."
  },
  {
    title: "Email Composition",
    prompt: "Write a professional follow-up email to a potential client after a sales meeting. Reference key discussion points and propose next steps while maintaining enthusiasm."
  }
];

function App() {
  const [prompt, setPrompt] = useState('');
  const [jsonOutput, setJsonOutput] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [showAllExamples, setShowAllExamples] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('');

  const parsePromptToJson = (inputPrompt: string): string => {
    if (!inputPrompt.trim()) {
      return '';
    }

    try {
      // Intelligent parsing logic
      const lines = inputPrompt.split('\n').filter(line => line.trim());
      
      let role = 'user';
      let content = inputPrompt.trim();
      let parameters: any = {};
      let metadata: any = {};

      // Detect role patterns
      if (inputPrompt.toLowerCase().includes('you are') || inputPrompt.toLowerCase().includes('act as')) {
        role = 'system';
      } else if (inputPrompt.toLowerCase().includes('assistant:') || inputPrompt.toLowerCase().includes('ai:')) {
        role = 'assistant';
      }

      // Extract parameters if mentioned
      if (inputPrompt.toLowerCase().includes('creative') || inputPrompt.toLowerCase().includes('imaginative')) {
        parameters.temperature = 0.9;
      } else if (inputPrompt.toLowerCase().includes('precise') || inputPrompt.toLowerCase().includes('accurate')) {
        parameters.temperature = 0.1;
      } else {
        parameters.temperature = 0.7;
      }

      // Set max tokens based on content length
      if (inputPrompt.length > 500) {
        parameters.max_tokens = 1000;
      } else if (inputPrompt.length > 200) {
        parameters.max_tokens = 500;
      } else {
        parameters.max_tokens = 200;
      }

      parameters.top_p = 0.9;

      // Determine category and complexity
      if (inputPrompt.toLowerCase().includes('code') || inputPrompt.toLowerCase().includes('program')) {
        metadata.category = 'programming';
        metadata.complexity = 'high';
        // Add language if selected
        if (selectedLanguage) {
          parameters.language = selectedLanguage;
        }
      } else if (inputPrompt.toLowerCase().includes('story') || inputPrompt.toLowerCase().includes('creative')) {
        metadata.category = 'creative';
        metadata.complexity = 'medium';
      } else if (inputPrompt.toLowerCase().includes('analyze') || inputPrompt.toLowerCase().includes('data')) {
        metadata.category = 'analysis';
        metadata.complexity = 'high';
      } else {
        metadata.category = 'general';
        metadata.complexity = 'low';
      }

      metadata.estimated_tokens = Math.ceil(inputPrompt.length / 4);

      const result: ParsedPrompt = {
        role,
        content,
        parameters,
        metadata
      };

      return JSON.stringify(result, null, 2);
    } catch (err) {
      throw new Error('Failed to parse prompt');
    }
  };

  useEffect(() => {
    try {
      setError('');
      const result = parsePromptToJson(prompt);
      setJsonOutput(result);
    } catch (err) {
      setError('Error parsing prompt. Please check your input.');
      setJsonOutput('');
    }
  }, [prompt, selectedLanguage]);

  const copyToClipboard = async () => {
    if (jsonOutput) {
      try {
        await navigator.clipboard.writeText(jsonOutput);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  };

  const clearAll = () => {
    setPrompt('');
    setJsonOutput('');
    setError('');
  };

  const loadExample = (examplePrompt: string) => {
    setPrompt(examplePrompt);
  };

  const displayedExamples = showAllExamples ? EXAMPLE_PROMPTS : EXAMPLE_PROMPTS.slice(0, 8);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-500 to-teal-500 p-2 rounded-lg">
                <Code className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Prompt Parser</h1>
                <p className="text-slate-400 text-sm">Convert prompts to structured JSON</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={clearAll}
                className="flex items-center space-x-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors duration-200"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Examples Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center">
              <FileText className="w-5 h-5 mr-2 text-blue-400" />
              Example Prompts
            </h2>
            <button
              onClick={() => setShowAllExamples(!showAllExamples)}
              className="flex items-center space-x-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors duration-200 text-sm"
            >
              {showAllExamples ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  <span>View Less</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  <span>View More</span>
                </>
              )}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayedExamples.map((example, index) => (
              <button
                key={index}
                onClick={() => loadExample(example.prompt)}
                className="text-left p-4 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 rounded-lg transition-all duration-200 hover:border-blue-500/50 group h-32 flex flex-col"
              >
                <h3 className="font-medium text-white group-hover:text-blue-400 mb-2 text-sm">{example.title}</h3>
                <p className="text-slate-400 text-xs flex-1 overflow-hidden">{example.prompt.substring(0, 120)}...</p>
              </button>
            ))}
          </div>
          {!showAllExamples && (
            <div className="text-center mt-4">
              <p className="text-slate-400 text-sm">
                Showing {displayedExamples.length} of {EXAMPLE_PROMPTS.length} examples
              </p>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white flex items-center">
                <Zap className="w-5 h-5 mr-2 text-yellow-400" />
                Input Prompt
              </h2>
              <span className="text-sm text-slate-400">
                {prompt.length} characters
              </span>
            </div>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter your prompt here... For example: 'Write a creative story about AI' or 'Analyze the following data and provide insights'"
                className="w-full h-96 p-4 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
              {prompt && (
                <div className="absolute top-2 right-2">
                  <div className="bg-blue-500/20 text-blue-300 px-2 py-1 rounded text-xs">
                    Active
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Output Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white flex items-center">
                <Code className="w-5 h-5 mr-2 text-green-400" />
                JSON Output
              </h2>
              {jsonOutput && (
                <button
                  onClick={copyToClipboard}
                  className="flex items-center space-x-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-200 text-sm"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>
            {/* Show language selector ONLY for coding prompts */}
            {(prompt.toLowerCase().includes('code') || prompt.toLowerCase().includes('program')) && (
              <div className="mb-2">
                <label className="text-slate-300 text-sm mr-2" htmlFor="output-language">Language:</label>
                <select
                  id="output-language"
                  value={selectedLanguage}
                  onChange={e => setSelectedLanguage(e.target.value)}
                  className="bg-slate-800 border border-blue-500 focus:ring-2 focus:ring-blue-500 text-white rounded px-2 py-1 outline-none transition-all duration-200"
                  autoFocus
                >
                  <option value="">Select</option>
                  <option value="js">JavaScript</option>
                  <option value="java">Java</option>
                  <option value="node">Node.js</option>
                  <option value="python">Python</option>
                  <option value="csharp">C#</option>
                  <option value="cpp">C++</option>
                  <option value="go">Go</option>
                  <option value="ruby">Ruby</option>
                </select>
              </div>
            )}
            <div className="relative">
              <textarea
                value={jsonOutput}
                onChange={(e) => {
                  setJsonOutput(e.target.value);
                  try {
                    JSON.parse(e.target.value);
                    setError('');
                  } catch {
                    setError('Invalid JSON format');
                  }
                }}
                placeholder="JSON output will appear here..."
                className="w-full h-96 p-4 bg-slate-800 border border-slate-700 rounded-lg text-green-300 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
              />
              {jsonOutput && !error && (
                <div className="absolute top-2 right-2">
                  <div className="bg-green-500/20 text-green-300 px-2 py-1 rounded text-xs">
                    Valid JSON
                  </div>
                </div>
              )}
              {error && (
                <div className="absolute bottom-2 left-2">
                  <span className="text-red-400 text-xs">{error}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-slate-800/30 rounded-lg border border-slate-700/50">
            <div className="bg-blue-500/20 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Zap className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="font-semibold text-white mb-2">Real-time Parsing</h3>
            <p className="text-slate-400 text-sm">
              Converts your prompts to structured JSON instantly as you type
            </p>
          </div>
          
          <div className="text-center p-6 bg-slate-800/30 rounded-lg border border-slate-700/50">
            <div className="bg-green-500/20 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Code className="w-6 h-6 text-green-400" />
            </div>
            <h3 className="font-semibold text-white mb-2">Smart Analysis</h3>
            <p className="text-slate-400 text-sm">
              Automatically detects prompt patterns and suggests optimal parameters
            </p>
          </div>
          
          <div className="text-center p-6 bg-slate-800/30 rounded-lg border border-slate-700/50">
            <div className="bg-purple-500/20 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Copy className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="font-semibold text-white mb-2">Easy Export</h3>
            <p className="text-slate-400 text-sm">
              Copy formatted JSON with one click for use in your applications
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;