'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, Mic, MicOff, Loader2 } from 'lucide-react';
import { Event, Registration, Attendance } from '../lib/api';

interface AIAssistantProps {
  events: Event[];
  registrations: Registration[];
  attendance: Attendance[];
  onClose: () => void;
}

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function AIAssistant({ events, registrations, attendance, onClose }: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      content: 'Hello! I\'m your AI Analytics Assistant. I can help you analyze your event data, generate reports, and provide insights. What would you like to know?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateResponse = async (query: string): Promise<string> => {
    // Simple AI logic - in a real app, this would call an AI service
    const lowerQuery = query.toLowerCase();

    if (lowerQuery.includes('best performing event')) {
      const eventStats = events.map(event => {
        const regs = registrations.filter(r => r.event_id === event.id).length;
        const atts = attendance.filter(a => a.event_id === event.id && a.status === 'PRESENT').length;
        return { ...event, registrations: regs, attendance: atts, rate: regs > 0 ? (atts / regs) * 100 : 0 };
      });
      const best = eventStats.sort((a, b) => b.registrations - a.registrations)[0];
      return `The best performing event is "${best?.title}" with ${best?.registrations} registrations and ${best?.rate.toFixed(1)}% attendance rate.`;
    }

    if (lowerQuery.includes('total registrations')) {
      return `You have ${registrations.length} total registrations across all events.`;
    }

    if (lowerQuery.includes('attendance rate')) {
      const totalRegs = registrations.length;
      const totalAtt = attendance.filter(a => a.status === 'PRESENT').length;
      const rate = totalRegs > 0 ? (totalAtt / totalRegs) * 100 : 0;
      return `Your overall attendance rate is ${rate.toFixed(1)}% (${totalAtt} out of ${totalRegs} registrations).`;
    }

    if (lowerQuery.includes('generate report')) {
      const report = `
📊 Analytics Report Summary:
• Total Events: ${events.length}
• Total Registrations: ${registrations.length}
• Total Attendance: ${attendance.filter(a => a.status === 'PRESENT').length}
• Average Attendance Rate: ${((attendance.filter(a => a.status === 'PRESENT').length / registrations.length) * 100).toFixed(1)}%

Best performing event: ${events.map(e => ({...e, regs: registrations.filter(r => r.event_id === e.id).length})).sort((a,b) => b.regs - a.regs)[0]?.title}
      `.trim();
      return report;
    }

    if (lowerQuery.includes('recommend') || lowerQuery.includes('suggest')) {
      const lowAttendanceEvents = events.filter(event => {
        const regs = registrations.filter(r => r.event_id === event.id).length;
        const atts = attendance.filter(a => a.event_id === event.id && a.status === 'PRESENT').length;
        return regs > 0 && (atts / regs) * 100 < 50;
      });

      if (lowAttendanceEvents.length > 0) {
        return `I recommend focusing on improving attendance for: ${lowAttendanceEvents.map(e => e.title).join(', ')}. Consider sending personalized reminders or adjusting event timing.`;
      }
      return 'Great job! All your events have good attendance rates. Keep up the excellent work!';
    }

    // Default response
    return 'I can help you with questions about event performance, attendance rates, generating reports, and recommendations for improvement. Try asking about "best performing event", "total registrations", "attendance rate", or "generate report".';
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await generateResponse(input);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceInput = () => {
    // Simple voice input simulation - in real app, integrate with Web Speech API
    setIsListening(!isListening);
    if (!isListening) {
      setTimeout(() => {
        setInput('What is the best performing event?');
        setIsListening(false);
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">AI Analytics Assistant</h3>
              <p className="text-sm text-slate-500">Powered by AI</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.type === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-900'
              }`}>
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                <p className="text-xs opacity-70 mt-1">
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm text-slate-600">Thinking...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask me about your analytics..."
              className="flex-1 px-4 py-2 border border-slate-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            />
            <button
              onClick={handleVoiceInput}
              className={`p-2 rounded-full ${isListening ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-600'} hover:bg-slate-200`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
