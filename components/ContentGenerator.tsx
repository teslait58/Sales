import React, { useState } from 'react';
import { AnalysisResult, SalesStage, ActionGoal, CommunicationChannel, GeneratedContent } from '../types';
import { generateSalesContent } from '../services/geminiService';
import { Wand2, Copy, Check, Mail, Phone, Loader2, History, Info } from 'lucide-react';

interface Props {
  analysis: AnalysisResult;
  lastMeetingSummary: string;
}

const STAGE_GUIDANCE: Record<SalesStage, string> = {
  [SalesStage.PROSPECTING]: "Strategy: Optimizes for high open rates & curiosity. Keeps content brief and low-friction to respect their time.",
  [SalesStage.DISCOVERY]: "Strategy: Focuses on open-ended, probing questions to uncover hidden pain points in their current workflow.",
  [SalesStage.OPPORTUNITY]: "Strategy: Maps specific technical capabilities to their needs to build a strong, ROI-focused business case.",
  [SalesStage.NEGOTIATION]: "Strategy: Uses logical risk-mitigation arguments to objectively overcome objections and defend value.",
  [SalesStage.PENDING]: "Strategy: Provides reassurance and clear, structured next steps (action plan) to facilitate the final signature."
};

const ContentGenerator: React.FC<Props> = ({ analysis, lastMeetingSummary }) => {
  const [stage, setStage] = useState<SalesStage>(SalesStage.PROSPECTING);
  const [channel, setChannel] = useState<CommunicationChannel>(CommunicationChannel.EMAIL);
  const [goal, setGoal] = useState<ActionGoal>(ActionGoal.PITCH);
  const [includeSubjectLine, setIncludeSubjectLine] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedContent | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);
    try {
      const content = await generateSalesContent(
        analysis, 
        stage, 
        channel, 
        goal, 
        includeSubjectLine, 
        lastMeetingSummary
      );
      setResult(content);
    } catch (e) {
      console.error(e);
      alert("Failed to generate content. Please check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    const textToCopy = result.subjectLine 
      ? `Subject: ${result.subjectLine}\n\n${result.content}` 
      : result.content;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative transition-all duration-300">
      {/* Context Active Indicator */}
      {lastMeetingSummary.trim().length > 0 && (
        <div className="bg-amber-50 border-b border-amber-100 px-6 py-2 flex items-center gap-2 text-xs font-medium text-amber-800">
          <History className="w-3 h-3" />
          Using Last Meeting Context for Analysis & Prediction
        </div>
      )}

      <div className="p-6 border-b border-gray-100 bg-slate-50">
        <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <Wand2 className="w-5 h-5 text-indigo-600" />
          AI Playbook Generator
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Generate custom pitches, emails, and scripts tailored to {analysis.profile.headline}.
        </p>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Controls */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wide">Sales Stage</label>
            <select 
              className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={stage}
              onChange={(e) => setStage(e.target.value as SalesStage)}
            >
              {Object.values(SalesStage).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <div className="flex items-start gap-2 mt-2 p-2 bg-blue-50 rounded-md border border-blue-100">
              <Info className="w-3.5 h-3.5 text-blue-600 mt-0.5 shrink-0" />
              <p className="text-xs text-blue-800 leading-tight">
                {STAGE_GUIDANCE[stage]}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wide">Channel</label>
            <div className="flex rounded-lg shadow-sm">
              <button
                onClick={() => setChannel(CommunicationChannel.EMAIL)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium border border-r-0 rounded-l-lg ${
                  channel === CommunicationChannel.EMAIL
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                <Mail className="w-4 h-4" /> Email
              </button>
              <button
                onClick={() => setChannel(CommunicationChannel.CALL)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium border rounded-r-lg ${
                  channel === CommunicationChannel.CALL
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                <Phone className="w-4 h-4" /> Call
              </button>
            </div>
            
            {channel === CommunicationChannel.EMAIL && (
              <div className="mt-3 flex items-center">
                <input
                  id="include-subject"
                  type="checkbox"
                  checked={includeSubjectLine}
                  onChange={(e) => setIncludeSubjectLine(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
                />
                <label htmlFor="include-subject" className="ml-2 block text-sm text-gray-600 cursor-pointer select-none">
                  Include Subject Line
                </label>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wide">Goal</label>
            <select 
              className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={goal}
              onChange={(e) => setGoal(e.target.value as ActionGoal)}
            >
              {Object.values(ActionGoal).map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full mt-4 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            Generate Content
          </button>
        </div>

        {/* Output Area */}
        <div className="md:col-span-2 bg-gray-50 rounded-lg border border-gray-200 p-4 min-h-[300px] relative flex flex-col">
          {!result && !loading && (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              Select options and click generate to create tailored content.
            </div>
          )}
          
          {loading && (
            <div className="flex-1 flex items-center justify-center text-indigo-600 gap-2">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-sm font-medium">Analyzying meeting context & generating unique playbook...</span>
            </div>
          )}

          {result && !loading && (
            <div className="flex flex-col h-full animate-fade-in">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                    {channel}
                  </span>
                  <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                    {goal}
                  </span>
                </div>
                <button 
                  onClick={copyToClipboard}
                  className="text-gray-500 hover:text-gray-700 p-1"
                  title="Copy to clipboard"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              <div className="bg-white p-4 rounded border border-gray-200 shadow-sm flex-1 overflow-y-auto custom-scroll mb-4 font-mono text-sm text-slate-700 whitespace-pre-wrap">
                {result.subjectLine && (
                  <div className="mb-4 pb-4 border-b border-gray-100">
                    <span className="font-bold text-gray-900">Subject:</span> {result.subjectLine}
                  </div>
                )}
                {result.content}
              </div>

              <div className="bg-amber-50 border border-amber-100 rounded p-3">
                <h4 className="text-xs font-bold text-amber-800 mb-2 uppercase">PM/Sales Analysis:</h4>
                <ul className="text-xs text-amber-700 space-y-1 list-disc pl-4">
                  {result.keyPoints.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentGenerator;