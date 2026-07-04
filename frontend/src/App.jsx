import React, { useState } from 'react';
import { Sparkles, RefreshCw, Activity, Heart, ShieldAlert, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Dropzone from './components/Dropzone';
import NutritionLabel from './components/NutritionLabel';
import ChatInterface from './components/ChatInterface';
import Toast from './components/Toast';

const API_BASE_URL = 'http://localhost:8000';

export default function App() {
  const [sessionData, setSessionData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'label'

  const showToast = (message, type = 'error') => {
    setToast({ message, type });
  };

  const handleImageUpload = async (file) => {
    setIsLoading(true);
    
    // Set local image preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorDetail = await response.json();
        throw new Error(errorDetail.detail || 'Failed to analyze image');
      }

      const data = await response.json();
      setSessionData(data);
      setMessages([{ role: 'assistant', content: data.message }]);
    } catch (error) {
      console.error('Error uploading image:', error);
      showToast(error.message || 'Failed to analyze image', 'error');
      setImagePreview(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (text) => {
    if (!sessionData?.session_id || isSending) return;

    const userMessage = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMessage]);
    setIsSending(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          session_id: sessionData.session_id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get chat response');
      }

      const data = await response.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      console.error('Error sending message:', error);
      showToast('Failed to send message. Please check if backend is running.', 'error');
    } finally {
      setIsSending(false);
    }
  };

  const handleReset = () => {
    setSessionData(null);
    setMessages([]);
    setImagePreview(null);
    setActiveTab('overview');
  };

  const getScoreColor = (score) => {
    if (score >= 8) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5';
    if (score >= 5) return 'text-amber-400 border-amber-500/30 bg-amber-500/5';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/5';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden">
      {/* Decorative Glow Spots */}
      <div className="glow-spot top-[-100px] left-[-100px]"></div>
      <div className="glow-spot bottom-[-100px] right-[-100px] bg-indigo-500/10"></div>

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/70 backdrop-blur-md relative z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                NutriChat <span className="text-indigo-400">AI</span>
              </span>
              <p className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Healthy Eating Partner</p>
            </div>
          </div>

          {sessionData && (
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-semibold transition-all active:scale-95 shadow-md"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Analyze New Meal
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col justify-center">
        {!sessionData ? (
          <div className="max-w-4xl mx-auto text-center space-y-8 py-10">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider animate-pulse">
                <Sparkles className="w-3.5 h-3.5" /> Multimodal Food Intelligence
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">
                Understand your food.<br />
                <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
                  Perfect your nutrition.
                </span>
              </h1>
              <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
                Take or upload a picture of any meal. Our AI generates an FDA-style nutrition facts label and matches you with a coach to answer all your dietary questions.
              </p>
            </div>

            <div className="pt-4">
              <Dropzone 
                onUpload={handleImageUpload} 
                isLoading={isLoading} 
                onError={(msg) => showToast(msg, 'error')} 
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 text-left max-w-3xl mx-auto">
              <div className="p-5 rounded-2xl bg-slate-900/30 border border-slate-900 flex flex-col gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <Heart className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-200">1. Take a Photo</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">Snap a picture of your plate, snack, or drink. No manual entry needed.</p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/30 border border-slate-900 flex flex-col gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-200">2. FDA Label</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">Get detailed calorie count, fats, sodium, sugars, and micro-nutrients.</p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/30 border border-slate-900 flex flex-col gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-200">3. Chat with Coach</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">Ask anything about calories, keto compatibility, or healthy alternatives.</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left side: Nutrition facts & Image Details */}
            <div className="lg:col-span-5 space-y-6 flex flex-col items-center lg:items-stretch">
              
              {/* Tab Selector */}
              <div className="w-full flex bg-slate-900/60 p-1 border border-slate-800 rounded-xl">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all ${
                    activeTab === 'overview'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/10'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Meal Overview
                </button>
                <button
                  onClick={() => setActiveTab('label')}
                  className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all ${
                    activeTab === 'label'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/10'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  FDA Nutrition Label
                </button>
              </div>

              {/* Tab Content Display */}
              <div className="w-full min-h-[500px]">
                <AnimatePresence mode="wait">
                  {activeTab === 'overview' ? (
                    <motion.div
                      key="overview"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                      className="space-y-6 w-full"
                    >
                      {/* Photo & Health score layout */}
                      <div className="flex flex-col gap-4 bg-slate-900/40 border border-slate-900/80 p-5 rounded-3xl">
                        {/* Full-width Cover Photo */}
                        <div className="w-full aspect-video rounded-2xl overflow-hidden border border-slate-800 shadow-md shrink-0">
                          <img
                            src={imagePreview}
                            alt="Analyzed Meal"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        
                        {/* Health Rating Gauge & Title Info */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
                          <div className="flex-1">
                            <h2 className="text-base font-bold text-white tracking-tight">
                              {sessionData.nutrition_facts.food_name}
                            </h2>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {sessionData.nutrition_facts.dietary_flags?.map((flag, idx) => (
                                <span
                                  key={idx}
                                  className="px-2.5 py-0.5 bg-slate-950/40 border border-slate-850 rounded-lg text-[10px] font-bold text-slate-400"
                                >
                                  {flag}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Health Rating circle badge */}
                          <div className="flex items-center gap-3 bg-slate-950/40 border border-slate-850 p-2.5 rounded-2xl shrink-0">
                            <div className="relative flex items-center justify-center">
                              <svg className="w-12 h-12 transform -rotate-90">
                                <circle cx="24" cy="24" r="20" className="stroke-slate-800" strokeWidth="4.5" fill="transparent" />
                                <circle cx="24" cy="24" r="20" 
                                  className={`stroke-current ${
                                    sessionData.nutrition_facts.health_score >= 8 ? 'text-emerald-500' :
                                    sessionData.nutrition_facts.health_score >= 5 ? 'text-amber-500' : 'text-rose-500'
                                  }`}
                                  strokeWidth="4.5" 
                                  fill="transparent" 
                                  strokeDasharray={2 * Math.PI * 20}
                                  strokeDashoffset={2 * Math.PI * 20 * (1 - sessionData.nutrition_facts.health_score / 10)}
                                />
                              </svg>
                              <span className="absolute text-[13px] font-black text-white">{sessionData.nutrition_facts.health_score}</span>
                            </div>
                            <div className="text-[10px] text-slate-455 leading-tight">
                              <span className="font-bold text-slate-350">Score {sessionData.nutrition_facts.health_score}/10</span><br />
                              {sessionData.nutrition_facts.health_score >= 8 ? 'Highly healthy' :
                               sessionData.nutrition_facts.health_score >= 5 ? 'Nutritious' : 'Less healthy'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Meal Overview summary */}
                      <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-900 w-full">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-indigo-400" /> Meal Overview
                        </h3>
                        <p className="text-sm text-slate-300 leading-relaxed font-medium">
                          {sessionData.nutrition_facts.health_summary}
                        </p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="label"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                      className="flex justify-center w-full"
                    >
                      <NutritionLabel data={sessionData.nutrition_facts} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>

            {/* Right side: Chatbot interaction */}
            <div className="lg:col-span-7">
              <ChatInterface
                messages={messages}
                onSendMessage={handleSendMessage}
                isSending={isSending}
                foodName={sessionData.nutrition_facts.food_name}
              />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-900 text-center text-xs text-slate-600 font-medium">
        © 2026 NutriChat AI. Food analysis estimates are model predictions. Always verify critical dietary needs.
      </footer>

      {/* Custom Toast Notifications */}
      <AnimatePresence>
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
