import React, { useState } from 'react';
import { analyzeProfile } from './services/geminiService';
import { AnalysisResult } from './types';
import DiscChart from './components/DiscChart';
import OceanChart from './components/OceanChart';
import ContentGenerator from './components/ContentGenerator';
import { 
  BrainCircuit, 
  Search, 
  ThumbsUp, 
  ThumbsDown, 
  Battery, 
  BatteryWarning, 
  MessageSquare, 
  PenTool,
  Zap,
  ArrowRight,
  Loader2,
  History,
  X,
  Save,
  NotebookPen
} from 'lucide-react';

const SAMPLE_PROFILE = `John Doe is a detail-oriented Senior Architect with over 15 years of experience in commercial construction management. He values precision, structured workflows, and proven data over intuition. He is skeptical of rapid changes but loyal to partners who demonstrate reliability and technical competence. Currently focused on streamlining BIM workflows and reducing overhead costs.`;

export default function App() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [meetingSummary, setMeetingSummary] = useState('');

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeProfile(input);
      setAnalysis(result);
    } catch (err) {
      setError("Failed to analyze profile. Please ensure your API Key is set in the environment.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 relative overflow-x-hidden">
      {/* Header */}
      <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-8 h-8 text-indigo-400" />
            <span className="text-xl font-bold tracking-tight">InsightSales <span className="text-indigo-400">AI</span></span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="flex items-center gap-2 text-sm bg-slate-800 hover:bg-slate-700 text-indigo-300 px-3 py-1.5 rounded-md transition-colors border border-slate-700"
            >
              <NotebookPen className="w-4 h-4" />
              <span className="hidden md:inline">Meeting Context</span>
              {meetingSummary && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
            </button>
            <div className="text-sm text-gray-400 hidden md:block border-l border-slate-700 pl-4">Tesla Outsourcing Services Edition</div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Search Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Analyze Prospect</h2>
          <div className="flex flex-col gap-4">
            <div className="relative">
              <textarea
                className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[100px] text-sm"
                placeholder="Paste LinkedIn 'About' section, Bio, or Resume text here..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <div className="absolute bottom-3 right-3 flex gap-2">
                 <button 
                  onClick={() => setInput(SAMPLE_PROFILE)}
                  className="text-xs text-gray-500 hover:text-indigo-600 underline"
                 >
                   Use Sample
                 </button>
              </div>
            </div>
            <button
              onClick={handleAnalyze}
              disabled={loading || !input}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Search className="w-5 h-5" />}
              {loading ? 'Analyzing Personality...' : 'Analyze Profile'}
            </button>
          </div>
          {error && <p className="mt-2 text-red-600 text-sm">{error}</p>}
        </div>

        {analysis && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Interactive Generator - Moved to top */}
            <ContentGenerator analysis={analysis} lastMeetingSummary={meetingSummary} />

            {/* Profile Overview Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 text-white">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">{analysis.profile.headline}</h2>
                    <p className="text-indigo-200 mt-1">{analysis.profile.summary}</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium border border-white/20">
                      Primary: {analysis.profile.primaryTrait}
                    </span>
                    <span className="bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium border border-white/20">
                      Secondary: {analysis.profile.secondaryTrait}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-gray-100">
                <div className="p-6">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">DISC Profile</h3>
                  <DiscChart scores={analysis.profile.discScores} />
                </div>
                <div className="p-6">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Big 5 Traits</h3>
                  <OceanChart scores={analysis.profile.oceanScores} />
                </div>
              </div>
            </div>

            {/* Strategy Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Behavioral Dos & Donts */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  Engagement Strategy
                </h3>
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold text-emerald-700 mb-2 flex items-center gap-2">
                      <ThumbsUp className="w-4 h-4" /> Do's
                    </h4>
                    <ul className="space-y-2">
                      {analysis.guidance.dos.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-2">
                      <ThumbsDown className="w-4 h-4" /> Don'ts
                    </h4>
                    <ul className="space-y-2">
                      {analysis.guidance.donts.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Energy & Motivation */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                 <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Battery className="w-5 h-5 text-blue-500" />
                  Drivers & Drainers
                </h3>
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold text-indigo-700 mb-2 flex items-center gap-2">
                      <Zap className="w-4 h-4" /> Energizers
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {analysis.guidance.energizers.map((item, i) => (
                        <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-md font-medium border border-indigo-100">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-orange-700 mb-2 flex items-center gap-2">
                      <BatteryWarning className="w-4 h-4" /> Drainers
                    </h4>
                    <div className="flex flex-wrap gap-2">
                       {analysis.guidance.drainers.map((item, i) => (
                        <span key={i} className="px-3 py-1 bg-orange-50 text-orange-700 text-xs rounded-md font-medium border border-orange-100">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                   <div className="pt-4 border-t border-gray-100">
                    <h4 className="text-sm font-semibold text-slate-700 mb-2">Buying Motivation</h4>
                    <p className="text-sm text-slate-600 italic">"{analysis.guidance.buyingMotivation}"</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Communication Advice */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-indigo-50 rounded-xl p-6 border border-indigo-100">
                  <h3 className="font-bold text-indigo-900 mb-3 flex items-center gap-2">
                    <PenTool className="w-4 h-4" /> Writing Style
                  </h3>
                  <p className="text-sm text-indigo-800 leading-relaxed">
                    {analysis.guidance.writingStyle}
                  </p>
               </div>
               <div className="bg-teal-50 rounded-xl p-6 border border-teal-100">
                  <h3 className="font-bold text-teal-900 mb-3 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" /> Speaking Style
                  </h3>
                  <p className="text-sm text-teal-800 leading-relaxed">
                    {analysis.guidance.speakingStyle}
                  </p>
               </div>
            </div>

            {/* Mind Map / Logic Flow */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
               <h3 className="text-lg font-bold text-gray-900 mb-6">Strategic Call Flow Logic</h3>
               <div className="relative">
                  {/* Vertical line connecting nodes */}
                  <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-gray-200"></div>
                  
                  <div className="space-y-8 relative">
                    {analysis.mindMapNodes.map((node, index) => (
                      <div key={index} className="flex gap-4">
                        <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold shrink-0 z-10 ring-4 ring-white">
                          {index + 1}
                        </div>
                        <div className="flex-1 bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-indigo-300 transition-colors">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-gray-900">{node.step}</h4>
                          </div>
                          <p className="text-sm text-gray-700 mb-3">{node.action}</p>
                          <div className="text-xs bg-amber-50 text-amber-800 p-2 rounded border border-amber-100 flex items-start gap-2">
                            <span className="font-bold">If resistance:</span> {node.contingency}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
               </div>
            </div>

          </div>
        )}
      </main>

      {/* Context Sidebar / Drawer */}
      <div className={`fixed inset-0 z-50 overflow-hidden ${isSidebarOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}>
        <div className={`absolute inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setIsSidebarOpen(false)} />
        <div className={`absolute inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl transform transition-transform duration-300 ease-out ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="h-full flex flex-col">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-600" />
                Meeting Context
              </h3>
              <button onClick={() => setIsSidebarOpen(false)} className="text-gray-400 hover:text-gray-500">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="space-y-4">
                <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                  <h4 className="text-sm font-bold text-indigo-900 mb-2">Why use this?</h4>
                  <p className="text-xs text-indigo-800 leading-relaxed">
                    Paste notes from your last call or email exchange. The AI will analyze this history to:
                    <ul className="list-disc pl-4 mt-1 space-y-1">
                      <li>Predict the client's next question</li>
                      <li>Reference specific pain points raised</li>
                      <li>Tailor the tone based on previous rapport</li>
                    </ul>
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Meeting / Interaction Summary
                  </label>
                  <textarea
                    className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm resize-none"
                    placeholder="e.g., Client was interested in Revit modeling but concerned about QA turnaround times. Mentioned they have a project starting next month..."
                    value={meetingSummary}
                    onChange={(e) => setMeetingSummary(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-lg font-medium transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Context & Close
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}