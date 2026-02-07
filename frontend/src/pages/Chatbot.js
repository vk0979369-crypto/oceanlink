import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { MessageCircle, Send, Bot, User, Fish, AlertTriangle } from 'lucide-react';

const Chatbot = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: `Hello ${user.username}! I'm your Fish Assistant. I can help you with:\n\n🐟 Fish species information (demand, prices, locations)\n🎣 Sustainable fishing methods\n📍 Fish-rich locations\n⚖️ Legal status and regulations\n💰 Market prices and demand\n\nTry asking: "Tell me about salmon" or "What are sustainable fishing methods?"`
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || loading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await axios.post('/api/chatbot/ask', {
        question: inputMessage
      });

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.data.response
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      toast.error('Failed to get response from fish assistant');
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: 'Sorry, I encountered an error. Please try again.'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    "Tell me about salmon",
    "What are sustainable fishing methods?",
    "Which fish are illegal to catch?",
    "Show me fish-rich locations",
    "What's the current market demand?"
  ];

  const handleQuickQuestion = (question) => {
    setInputMessage(question);
  };

  const formatMessage = (content) => {
    // Convert markdown-like formatting to HTML
    let formatted = content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/🐟|🎣|📍|🌱|⚖️|💰|📅|⚠️|🔥|📈|💡|🌊|🚫|🐢|🕸️|⏰|📏/g, '<span style="font-size: 1.2em;">$&</span>')
      .replace(/\n/g, '<br>');

    return { __html: formatted };
  };

  return (
    <div style={{ paddingTop: '100px', minHeight: '100vh' }}>
      <div className="container">
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div className="card" style={{ padding: 0, height: '70vh', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <div style={{
              padding: '1.5rem',
              borderBottom: '1px solid #e5e7eb',
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              color: 'white',
              borderRadius: '12px 12px 0 0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Bot size={32} style={{ marginRight: '1rem' }} />
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Fish Assistant</h2>
                  <p style={{ margin: 0, opacity: 0.9, fontSize: '0.875rem' }}>
                    Your AI guide for sustainable fishing
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div style={{
              flex: 1,
              padding: '1rem',
              overflowY: 'auto',
              background: '#f9fafb'
            }}>
              {messages.map((message) => (
                <div
                  key={message.id}
                  style={{
                    display: 'flex',
                    marginBottom: '1rem',
                    justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    maxWidth: '80%',
                    flexDirection: message.type === 'user' ? 'row-reverse' : 'row'
                  }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: message.type === 'user' ? '#3b82f6' : '#10b981',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      margin: message.type === 'user' ? '0 0 0 0.5rem' : '0 0.5rem 0 0',
                      flexShrink: 0
                    }}>
                      {message.type === 'user' ? <User size={20} /> : <Bot size={20} />}
                    </div>
                    <div style={{
                      background: message.type === 'user' ? '#3b82f6' : 'white',
                      color: message.type === 'user' ? 'white' : '#1f2937',
                      padding: '0.75rem 1rem',
                      borderRadius: '12px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                      fontSize: '0.875rem',
                      lineHeight: '1.5'
                    }}>
                      {message.content.includes('⚠️') && (
                        <div style={{
                          background: '#fef3c7',
                          color: '#92400e',
                          padding: '0.5rem',
                          borderRadius: '6px',
                          marginBottom: '0.5rem',
                          border: '1px solid #fbbf24'
                        }}>
                          <AlertTriangle size={16} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                          Warning Message
                        </div>
                      )}
                      <div dangerouslySetInnerHTML={formatMessage(message.content)} />
                    </div>
                  </div>
                </div>
              ))}
              
              {loading && (
                <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: '#10b981',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      marginRight: '0.5rem'
                    }}>
                      <Bot size={20} />
                    </div>
                    <div style={{
                      background: 'white',
                      padding: '0.75rem 1rem',
                      borderRadius: '12px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                    }}>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: '#6b7280',
                          animation: 'bounce 1.4s infinite ease-in-out'
                        }}></div>
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: '#6b7280',
                          animation: 'bounce 1.4s infinite ease-in-out 0.16s'
                        }}></div>
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: '#6b7280',
                          animation: 'bounce 1.4s infinite ease-in-out 0.32s'
                        }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Questions */}
            <div style={{
              padding: '1rem',
              borderTop: '1px solid #e5e7eb',
              background: 'white'
            }}>
              <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', color: '#6b7280' }}>
                Quick questions:
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {quickQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickQuestion(question)}
                    style={{
                      background: '#f3f4f6',
                      border: '1px solid #d1d5db',
                      borderRadius: '20px',
                      padding: '0.25rem 0.75rem',
                      fontSize: '0.75rem',
                      color: '#374151',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.background = '#e5e7eb';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.background = '#f3f4f6';
                    }}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} style={{
              padding: '1rem',
              borderTop: '1px solid #e5e7eb',
              background: 'white',
              borderRadius: '0 0 12px 12px'
            }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask about fish species, prices, locations, or sustainable methods..."
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '0.875rem'
                  }}
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !inputMessage.trim()}
                  className="btn btn-primary"
                  style={{
                    padding: '0.75rem 1rem',
                    display: 'flex',
                    alignItems: 'center',
                    opacity: loading || !inputMessage.trim() ? 0.5 : 1
                  }}
                >
                  <Send size={18} />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes bounce {
          0%, 80%, 100% {
            transform: scale(0);
          }
          40% {
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default Chatbot;