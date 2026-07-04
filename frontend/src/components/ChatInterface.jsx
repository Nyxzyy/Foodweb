import React, { useState, useRef, useEffect } from 'react';
import { Send, ArrowRight, MessageSquare, Sparkles, User, BrainCircuit } from 'lucide-react';

// Lightweight Markdown Formatter for rendering bold (**), lists (-), tables, and paragraphs
function formatMessageContent(text, isUser) {
  if (!text) return null;

  // Single line text (common for user inputs) shouldn't be wrapped in block tags to allow shrink-wrap
  if (!text.includes('\n') && !text.trim().startsWith('- ') && !text.trim().startsWith('* ') && !text.trim().startsWith('|')) {
    return (
      <span className={isUser ? 'text-white font-medium' : 'text-slate-200'}>
        {parseBoldText(text, isUser)}
      </span>
    );
  }

  const lines = text.split('\n');
  const renderedElements = [];
  
  let currentTable = null; // { headers: [], rows: [] }
  let currentList = null; // []
  
  const flushTable = (key) => {
    if (currentTable) {
      renderedElements.push(
        <div key={key} className="overflow-x-auto my-3.5 border border-slate-800 rounded-xl bg-slate-950/60 shadow-lg shadow-black/10">
          <table className="min-w-full text-xs text-left text-slate-350">
            <thead className="bg-slate-900/80 text-[10px] font-bold uppercase tracking-wider text-indigo-400 border-b border-slate-805">
              <tr>
                {currentTable.headers.map((h, i) => (
                  <th key={i} className="px-4 py-3 font-semibold">
                    {parseBoldText(h, isUser)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {currentTable.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-indigo-500/5 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5 font-medium leading-relaxed">
                      {parseBoldText(cell, isUser)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      currentTable = null;
    }
  };
  
  const flushList = (key) => {
    if (currentList) {
      renderedElements.push(
        <ul key={key} className="my-2.5 space-y-1.5 pl-1">
          {currentList}
        </ul>
      );
      currentList = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Check for Table Row
    if (trimmed.startsWith('|')) {
      flushList(`list-flush-${i}`);
      
      const cells = line.split('|')
        .map(c => c.trim())
        .filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);
      
      const isSeparator = cells.every(c => /^:?-+:?$/.test(c));
      
      if (isSeparator) {
        continue;
      }
      
      if (!currentTable) {
        currentTable = { headers: cells, rows: [] };
      } else {
        currentTable.rows.push(cells);
      }
      continue;
    } else {
      flushTable(`table-flush-${i}`);
    }
    
    // Check for Bullet List Item
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const content = trimmed.substring(2);
      if (!currentList) {
        currentList = [];
      }
      currentList.push(
        <li key={`li-${i}`} className={`ml-5 list-disc my-1 leading-relaxed ${isUser ? 'text-white' : 'text-slate-300'}`}>
          {parseBoldText(content, isUser)}
        </li>
      );
      continue;
    } else {
      flushList(`list-flush-${i}`);
    }
    
    // Check for empty line
    if (trimmed === '') {
      renderedElements.push(<div key={`space-${i}`} className="h-2.5" />);
      continue;
    }
    
    // Normal paragraph line
    renderedElements.push(
      <p 
        key={`p-${i}`} 
        className={`my-2 leading-relaxed ${
          isUser 
            ? 'text-white text-right ml-auto w-fit font-medium' 
            : 'text-slate-300 text-left'
        }`}
      >
        {parseBoldText(line, isUser)}
      </p>
    );
  }
  
  flushTable('table-final');
  flushList('list-final');
  
  return renderedElements;
}

function parseBoldText(text, isUser) {
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return (
        <strong 
          key={index} 
          className={`font-bold rounded-sm px-1 ${
            isUser 
              ? 'text-white bg-white/20' 
              : 'text-white bg-indigo-500/10'
          }`}
        >
          {part}
        </strong>
      );
    }
    return part;
  });
}

export default function ChatInterface({ messages, onSendMessage, isSending, foodName }) {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isSending) return;
    onSendMessage(inputValue);
    setInputValue('');
  };

  const handleSuggestionClick = (suggestion) => {
    if (isSending) return;
    onSendMessage(suggestion);
  };

  const suggestions = [
    `Is this portion of ${foodName || 'food'} keto-friendly?`,
    `What are the health benefits of this ${foodName || 'meal'}?`,
    `Can you suggest a healthier substitute for this?`,
    `Is the sodium content here considered high?`
  ];

  return (
    <div className="flex flex-col h-[650px] bg-slate-900/30 backdrop-blur-xl border border-slate-900/80 rounded-3xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-950/50 border-b border-slate-900">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/15">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-100">Nutrition Coach</h2>
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-emerald-500/10 text-emerald-450 rounded-full text-[9px] font-bold uppercase tracking-wide">
                <span className="w-1 h-1 bg-emerald-400 rounded-full animate-pulse"></span>
                Active
              </div>
            </div>
            <p className="text-xs text-slate-400 font-medium">Discussing {foodName || 'your meal'}</p>
          </div>
        </div>
      </div>

      {/* Messages Pane */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={index}
              className={`flex w-full gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {/* Coach Avatar */}
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center text-indigo-400 shrink-0 shadow-sm mt-1">
                  <BrainCircuit className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] md:max-w-[80%] rounded-2xl px-5 py-3 text-sm shadow-lg leading-relaxed relative ${
                  isUser
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-650 text-white rounded-tr-none'
                    : 'bg-slate-900/60 text-slate-200 border border-slate-800/80 rounded-tl-none backdrop-blur-md'
                }`}
              >
                <div className="space-y-1">
                  {formatMessageContent(msg.content, isUser)}
                </div>
              </div>

              {/* User Avatar */}
              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 shadow-sm mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isSending && (
          <div className="flex justify-start w-full gap-3 animate-pulse">
            <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center text-indigo-400 shrink-0 shadow-sm mt-1">
              <BrainCircuit className="w-4 h-4 animate-spin text-indigo-400" />
            </div>
            <div className="max-w-[80%] rounded-2xl rounded-tl-none px-5 py-3 bg-slate-900/60 border border-slate-800 text-sm shadow-lg">
              <div className="flex items-center gap-1.5 py-1.5 px-0.5">
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {messages.length === 1 && !isSending && (
        <div className="px-6 py-3 bg-slate-950/20 border-t border-slate-900">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">Suggested Questions</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="text-xs bg-slate-900/60 hover:bg-indigo-650 hover:text-white border border-slate-800 hover:border-indigo-500 rounded-xl px-3.5 py-2 transition-all text-slate-300 flex items-center gap-1.5 active:scale-95 shadow-sm"
              >
                {suggestion} <ArrowRight className="w-3 h-3 text-indigo-400" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message input */}
      <form onSubmit={handleSubmit} className="p-4 bg-slate-950/40 border-t border-slate-900 flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={isSending ? "Waiting for response..." : "Ask your coach about this food..."}
          className="flex-1 bg-slate-900/60 border border-slate-800/80 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 rounded-2xl px-5 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all disabled:opacity-50"
          disabled={isSending}
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || isSending}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-900/80 text-white disabled:text-slate-600 px-5 rounded-2xl transition-all shadow-md hover:shadow-indigo-500/10 active:scale-95 flex items-center justify-center"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
