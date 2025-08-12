import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import coderAvatar from './assets/coder.png';
import supervisorAvatar from './assets/supervisor.png';
import userAvatar from './assets/user.png';

interface Message {
  text: string;
  sender: 'user' | 'agent';
  agent?: string;
  timestamp?: Date | string;
}

interface Agent {
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'typing';
  color: string;
}

function Chat() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  useEffect(() => {
    // Check system preference
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDarkMode(darkModeQuery.matches);
    
    // Apply class to document
    if (darkModeQuery.matches) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const agents: Record<string, Agent> = {
    'Programmer': {
      name: 'Programmer',
      avatar: coderAvatar,
      status: 'online',
      color: 'bg-blue-500'
    },
    'Supervisor': {
      name: 'Supervisor',
      avatar: supervisorAvatar,
      status: 'online',
      color: 'bg-purple-500'
    },
    'user': {
      name: 'You',
      avatar: userAvatar,
      status: 'online',
      color: 'bg-green-500'
    }
  };

  const [messages, setMessages] = useState<Message[]>([
    { 
      text: "Welcome to the agent chat! The Programmer and Supervisor are ready to help.", 
      sender: "agent", 
      agent: "Supervisor",
      timestamp: new Date() 
    }
  ]);
  const [query, setQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch the logs from the backend (simulating the logs from agent interaction)
  useEffect(() => {
    axios.get("http://localhost:8000/logs")
      .then(response => {
        if (response.data.logs && response.data.logs.length > 0) {
          const formattedLogs = response.data.logs.map((log: any) => ({
            text: log.message,
            sender: log.agent === "user" ? "user" : "agent",
            agent: log.agent,
            timestamp: log.timestamp
          }));
          setMessages(formattedLogs);
        }
      })
      .catch(() => {
        console.log("Backend not available, using default messages");
      });
  }, []);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;
    
    const newMessage: Message = { 
      text: query, 
      sender: "user",
      agent: "user",
      timestamp: new Date() 
    };
    setMessages(prevMessages => [...prevMessages, newMessage]);
    setQuery("");
    setIsTyping(true);

    try {
      // Send query to backend to save the message
      await axios.post("http://localhost:8000/send_message", {
        agent: "user",
        message: query,
      });

      // Simulate typing delay
      setTimeout(() => {
        const agentMessage: Message = { 
          text: "Message received and processing.", 
          sender: "agent",
          agent: "Programmer",
          timestamp: new Date() 
        };
        setMessages(prevMessages => [...prevMessages, agentMessage]);
        setIsTyping(false);
      }, 1000);
    } catch (error) {
      // Fallback response when backend is not available
      setTimeout(() => {
        const agentMessage: Message = { 
          text: "I received your message! (Backend not connected)", 
          sender: "agent",
          agent: "Supervisor",
          timestamp: new Date() 
        };
        setMessages(prevMessages => [...prevMessages, agentMessage]);
        setIsTyping(false);
      }, 1000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const getAgentAvatar = (agentName?: string) => {
    if (!agentName || !agents[agentName]) {
      return agents['Programmer'];
    }
    return agents[agentName];
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
      {/* Chat Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">AC</span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Agent Chat</h1>
              <div className="flex items-center space-x-2 text-sm">
                <span className="text-green-500">●</span>
                <span className="text-gray-500 dark:text-gray-400">Programmer & Supervisor online</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDarkMode ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
            
            <div className="flex items-center space-x-2">
              {Object.values(agents).slice(0, 2).map((agent, index) => (
                <div key={agent.name} className="relative">
                  <img 
                    src={agent.avatar} 
                    alt={agent.name}
                    className="w-8 h-8 rounded-full object-cover border-2 border-white dark:border-gray-800"
                  />
                  <div className={`absolute -bottom-1 -right-1 w-3 h-3 ${agent.status === 'online' ? 'bg-green-500' : 'bg-gray-400'} rounded-full border border-white dark:border-gray-800`}></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, index) => {
          const agent = getAgentAvatar(msg.agent);
          const isUser = msg.sender === "user";
          
          return (
            <div key={index} className={`flex items-end space-x-2 ${isUser ? "justify-end" : "justify-start"}`}>
              {!isUser && (
                <div className="flex-shrink-0 mb-1">
                  <img 
                    src={agent.avatar} 
                    alt={agent.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                </div>
              )}
              
              <div className={`max-w-xs lg:max-w-md ${isUser ? "order-1" : ""}`}>
                {!isUser && (
                  <div className="flex items-center space-x-2 mb-1 ml-1">
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{agent.name}</span>
                    <div className={`w-2 h-2 rounded-full ${agent.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                  </div>
                )}
                
                <div className={`px-4 py-3 rounded-2xl shadow-sm ${
                  isUser 
                    ? "bg-blue-500 text-white rounded-br-md" 
                    : "bg-white dark:bg-gray-700 text-gray-800 dark:text-white border border-gray-200 dark:border-gray-600 rounded-bl-md"
                }`}>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                  {msg.timestamp && (
                    <p className={`text-xs mt-2 ${
                      isUser ? "text-blue-100" : "text-gray-500 dark:text-gray-400"
                    }`}>
                      {typeof msg.timestamp === 'string' 
                        ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      }
                    </p>
                  )}
                </div>
              </div>
              
              {isUser && (
                <div className="flex-shrink-0 mb-1 order-2">
                  <img 
                    src={agent.avatar} 
                    alt={agent.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                </div>
              )}
            </div>
          );
        })}
        
        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-end space-x-2 justify-start">
            <div className="flex-shrink-0 mb-1">
              <img 
                src={agents['Programmer'].avatar} 
                alt="Programmer"
                className="w-8 h-8 rounded-full object-cover"
              />
            </div>
            <div className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-2xl rounded-bl-md shadow-sm px-4 py-3 max-w-xs">
              <div className="flex items-center space-x-1">
                <span className="text-xs text-gray-500 dark:text-gray-400 mr-2">Programmer is typing</span>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
        <form onSubmit={handleSubmit} className="flex items-end space-x-3">
          <div className="flex-1">
            <div className="relative bg-gray-100 dark:bg-gray-700 rounded-2xl border border-gray-200 dark:border-gray-600 focus-within:border-blue-500 dark:focus-within:border-blue-400 transition-colors">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                className="w-full px-4 py-3 bg-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none focus:outline-none max-h-32 rounded-2xl"
                rows={1}
                style={{ minHeight: '48px' }}
              />
              <div className="absolute right-3 bottom-3 flex items-center space-x-2">
                <button
                  type="button"
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={!query.trim()}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg ${
              query.trim() 
                ? "bg-blue-500 hover:bg-blue-600 text-white scale-100 hover:scale-105" 
                : "bg-gray-300 dark:bg-gray-600 text-gray-400 dark:text-gray-500 cursor-not-allowed scale-95"
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
        
        {/* Input Footer */}
        <div className="flex items-center justify-between mt-2 px-1">
          <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
            <span>Press Enter to send, Shift+Enter for new line</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-xs text-gray-500 dark:text-gray-400">Connected</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Chat;
