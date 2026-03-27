import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import ReactMarkdown from 'react-markdown';
import {
  MessageSquareText,
  Send,
  Bot,
  User,
  Sparkles,
  DollarSign,
  Wrench,
  TrendingUp,
  Loader2,
  Zap,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Lightbulb
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

const modes = [
  { id: 'sales', name: 'Sales Mode', icon: TrendingUp, color: 'text-blue-600', bgColor: 'bg-blue-100', description: 'Outreach, messaging, deal guidance' },
  { id: 'technical', name: 'Technical Mode', icon: Wrench, color: 'text-violet-600', bgColor: 'bg-violet-100', description: 'Features, workflows, integrations' },
  { id: 'revenue', name: 'Revenue Mode', icon: DollarSign, color: 'text-emerald-600', bgColor: 'bg-emerald-100', description: 'Rev share, forecasts, earnings' }
];

const quickPrompts = [
  { mode: 'sales', text: 'Write a cold outreach email for a construction company' },
  { mode: 'sales', text: 'What are the best objection handling techniques?' },
  { mode: 'technical', text: 'How do I set up workflow automation in GoCanvas?' },
  { mode: 'technical', text: 'What integrations work best for healthcare?' },
  { mode: 'revenue', text: 'Explain the partner revenue share model' },
  { mode: 'revenue', text: 'How do renewals affect my earnings?' }
];

const FunctionDisplay = ({ toolCall }) => {
  const [expanded, setExpanded] = useState(false);
  const name = toolCall?.name || 'Function';
  const status = toolCall?.status || 'pending';
  
  const statusConfig = {
    pending: { icon: Clock, color: 'text-slate-400', text: 'Pending' },
    running: { icon: Loader2, color: 'text-slate-500', text: 'Running...', spin: true },
    in_progress: { icon: Loader2, color: 'text-slate-500', text: 'Running...', spin: true },
    completed: { icon: CheckCircle2, color: 'text-green-600', text: 'Done' },
    success: { icon: CheckCircle2, color: 'text-green-600', text: 'Done' },
    failed: { icon: AlertCircle, color: 'text-red-500', text: 'Failed' },
    error: { icon: AlertCircle, color: 'text-red-500', text: 'Failed' }
  }[status] || { icon: Zap, color: 'text-slate-500', text: '' };
  
  const Icon = statusConfig.icon;
  
  return (
    <div className="mt-2 text-xs">
      <button
        onClick={() => setExpanded(!expanded)}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all",
          "hover:bg-slate-50",
          expanded ? "bg-slate-50 border-slate-300" : "bg-white border-slate-200"
        )}
      >
        <Icon className={cn("h-3 w-3", statusConfig.color, statusConfig.spin && "animate-spin")} />
        <span className="text-slate-700">{name}</span>
        <span className="text-slate-500">• {statusConfig.text}</span>
      </button>
    </div>
  );
};

const MessageBubble = ({ message }) => {
  const isUser = message.role === 'user';
  
  return (
    <div className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#005DAA] to-[#0084E8] flex items-center justify-center flex-shrink-0">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}
      <div className={cn("max-w-[85%]", isUser && "flex flex-col items-end")}>
        {message.content && (
          <div className={cn(
            "rounded-2xl px-4 py-2.5",
            isUser ? "bg-[#005DAA] text-white" : "bg-white border border-slate-200 shadow-sm"
          )}>
            {isUser ? (
              <p className="text-sm leading-relaxed">{message.content}</p>
            ) : (
              <ReactMarkdown 
                className="text-sm prose prose-sm prose-slate max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
              >
                {message.content}
              </ReactMarkdown>
            )}
          </div>
        )}
        
        {message.tool_calls?.length > 0 && (
          <div className="space-y-1 mt-2">
            {message.tool_calls.map((toolCall, idx) => (
              <FunctionDisplay key={idx} toolCall={toolCall} />
            ))}
          </div>
        )}
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center flex-shrink-0">
          <User className="w-4 h-4 text-slate-600" />
        </div>
      )}
    </div>
  );
};

export default function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeMode, setActiveMode] = useState('sales');
  const [conversationId, setConversationId] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    initConversation();
  }, []);

  const initConversation = async () => {
    try {
      const conversation = await base44.agents.createConversation({
        agent_name: 'partner_guide',
        metadata: { name: 'Partner Guide Session' }
      });
      setConversationId(conversation.id);
    } catch (error) {
      console.error('Failed to init conversation:', error);
    }
  };

  useEffect(() => {
    if (!conversationId) return;
    
    const unsubscribe = base44.agents.subscribeToConversation(conversationId, (data) => {
      setMessages(data.messages || []);
    });
    
    return () => unsubscribe();
  }, [conversationId]);

  const sendMessage = async (text) => {
    if (!text.trim() || !conversationId || isLoading) return;
    
    setInput('');
    setIsLoading(true);
    
    try {
      const conversation = await base44.agents.getConversation(conversationId);
      const modeContext = `[${activeMode.toUpperCase()} MODE] `;
      await base44.agents.addMessage(conversation, {
        role: 'user',
        content: modeContext + text
      });
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const filteredPrompts = quickPrompts.filter(p => p.mode === activeMode);

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6">
      {/* Left Panel - Chat */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-[#005DAA] to-[#0084E8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-white">GoCanvas AI Partner Guide</h2>
              <p className="text-xs text-blue-100">Your intelligent sales & technical assistant</p>
            </div>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="p-3 border-b border-slate-100 bg-slate-50">
          <div className="flex gap-2 overflow-x-auto">
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setActiveMode(mode.id)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap",
                  activeMode === mode.id
                    ? `${mode.bgColor} ${mode.color}`
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                <mode.icon className="w-4 h-4" />
                {mode.name}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#005DAA] to-[#0084E8] flex items-center justify-center mx-auto mb-4">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Welcome to AI Partner Guide</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                I'm here to help you with sales strategies, technical questions, and revenue guidance. Ask me anything!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message, idx) => (
                <MessageBubble key={idx} message={message} />
              ))}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#005DAA] to-[#0084E8] flex items-center justify-center">
                    <Loader2 className="w-4 h-4 text-white animate-spin" />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-sm">
                    <span className="text-sm text-slate-500">Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-slate-100 bg-slate-50">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything about GoCanvas..."
              className="min-h-[44px] max-h-32 resize-none bg-white"
              rows={1}
            />
            <Button 
              type="submit" 
              disabled={!input.trim() || isLoading}
              className="bg-[#005DAA] hover:bg-[#004A8C] px-4"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </div>

      {/* Right Panel - Quick Prompts */}
      <div className="lg:w-80 space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              Quick Prompts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {filteredPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => sendMessage(prompt.text)}
                className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-[#005DAA] hover:bg-blue-50 transition-all group"
              >
                <p className="text-sm text-slate-700 group-hover:text-[#005DAA]">{prompt.text}</p>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Current Mode</CardTitle>
          </CardHeader>
          <CardContent>
            {modes.filter(m => m.id === activeMode).map(mode => (
              <div key={mode.id} className={`p-4 rounded-xl ${mode.bgColor}`}>
                <div className="flex items-center gap-3 mb-2">
                  <mode.icon className={`w-5 h-5 ${mode.color}`} />
                  <span className={`font-semibold ${mode.color}`}>{mode.name}</span>
                </div>
                <p className="text-sm text-slate-600">{mode.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}