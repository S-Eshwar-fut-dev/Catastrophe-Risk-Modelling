import { useState, useRef, useEffect } from 'react';
import { Send, X, Bot, User, Sparkles, ChevronRight } from 'lucide-react';
import { api } from '../../services/api';

const SUGGESTIONS = [
  'What is our exposure if the cyclone shifts 50km north?',
  'Which assets have the highest PML contribution?',
  'Summarize the top 3 policy adjustment recommendations.',
  'What is the flood risk for Bay of Bengal assets?',
];

export default function AgentChatPanel() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello. I\'m the CatRisk AI Agent — powered by AWS Strand + ChromaDB. Ask me anything about your portfolio risk, PML, or policy adjustments.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const handleSend = async (text) => {
    const query = (text || input).trim();
    if (!query || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    setLoading(true);

    try {
      const result = await api.agent.query(query, { type: 'chat' });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: result.response || JSON.stringify(result, null, 2) },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `⚠️ Agent error: ${err.message}`, error: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ── Floating Pill Button ── */}
      <button
        onClick={() => setOpen(true)}
        style={{
          position: 'fixed',
          bottom: '32px',
          right: '32px',
          zIndex: 900,
          display: open ? 'none' : 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 22px',
          background: '#0D1F6E',
          color: '#FFFFFF',
          border: 'none',
          borderRadius: '9999px',
          fontSize: '14px',
          fontWeight: 600,
          cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(13,31,110,0.35)',
          transition: 'transform 150ms ease, box-shadow 150ms ease',
          fontFamily: 'var(--font-family)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 8px 28px rgba(13,31,110,0.45)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 20px rgba(13,31,110,0.35)';
        }}
      >
        <Sparkles size={16} />
        Ask the Agent
      </button>

      {/* ── Backdrop ── */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(13,31,110,0.08)',
            zIndex: 901,
            backdropFilter: 'blur(1px)',
          }}
        />
      )}

      {/* ── Slide-in Panel ── */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '420px',
          background: '#FFFFFF',
          zIndex: 902,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-4px 0 40px rgba(13,31,110,0.15)',
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 280ms cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Panel Header */}
        <div style={{
          background: '#0D1F6E',
          padding: '18px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px', height: '32px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Bot size={18} color="#FFFFFF" />
            </div>
            <div>
              <div style={{ color: '#FFFFFF', fontWeight: 700, fontSize: '15px', lineHeight: 1.2 }}>Risk Agent</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ADE80', display: 'inline-block' }} />
                AWS Strand · Mock Mode
              </div>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            style={{
              background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '6px',
              padding: '6px', cursor: 'pointer', color: '#FFFFFF', display: 'flex',
              transition: 'background 150ms ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          >
            <X size={16} />
          </button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {messages.map((msg, idx) => (
            <div key={idx} style={{
              display: 'flex',
              gap: '10px',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
              alignItems: 'flex-start',
            }}>
              {/* Avatar */}
              <div style={{
                width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                background: msg.role === 'user' ? '#E8ECF4' : '#0D1F6E',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {msg.role === 'user'
                  ? <User size={14} color="#4A5568" />
                  : <Bot size={14} color="#FFFFFF" />
                }
              </div>
              {/* Bubble */}
              <div style={{
                maxWidth: '80%',
                padding: '10px 14px',
                borderRadius: msg.role === 'user' ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                background: msg.role === 'user' ? '#0D1F6E' : '#F4F6FA',
                color: msg.role === 'user' ? '#FFFFFF' : msg.error ? '#C53030' : '#1A202C',
                fontSize: '13px',
                lineHeight: 1.6,
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              }}>
                {msg.text}
              </div>
            </div>
          ))}

          {/* Loading bubble */}
          {loading && (
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#0D1F6E', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bot size={14} color="#FFFFFF" />
              </div>
              <div style={{ padding: '10px 16px', background: '#F4F6FA', borderRadius: '12px 12px 12px 4px' }}>
                <div style={{ display: 'flex', gap: '4px', alignItems: 'center', height: '20px' }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{
                      width: 6, height: 6, borderRadius: '50%', background: '#0D1F6E',
                      animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                      opacity: 0.5,
                    }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions (only when no user messages yet) */}
        {messages.length === 1 && !loading && (
          <div style={{ padding: '0 20px 16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#718096', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
              Suggested Questions
            </div>
            {SUGGESTIONS.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSend(s)}
                style={{
                  background: '#F4F6FA',
                  border: '1px solid #E8ECF4',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  fontSize: '12px',
                  color: '#0D1F6E',
                  cursor: 'pointer',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'background 150ms ease, border-color 150ms ease',
                  fontFamily: 'var(--font-family)',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#E8EDF8'; e.currentTarget.style.borderColor = '#0D1F6E'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#F4F6FA'; e.currentTarget.style.borderColor = '#E8ECF4'; }}
              >
                <span>{s}</span>
                <ChevronRight size={12} style={{ flexShrink: 0 }} />
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid #E8ECF4',
          background: '#FFFFFF',
          flexShrink: 0,
        }}>
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            style={{ display: 'flex', gap: '10px' }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Ask about risk, PML, policies..."
              style={{
                flex: 1,
                padding: '10px 14px',
                border: '1px solid #E8ECF4',
                borderRadius: '8px',
                fontSize: '13px',
                fontFamily: 'var(--font-family)',
                color: '#1A202C',
                background: '#F4F6FA',
                outline: 'none',
                transition: 'border-color 150ms ease',
              }}
              onFocus={(e) => e.target.style.borderColor = '#0D1F6E'}
              onBlur={(e) => e.target.style.borderColor = '#E8ECF4'}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              style={{
                background: input.trim() && !loading ? '#0D1F6E' : '#E8ECF4',
                border: 'none',
                borderRadius: '8px',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: input.trim() && !loading ? 'pointer' : 'default',
                transition: 'background 150ms ease',
                flexShrink: 0,
              }}
            >
              <Send size={16} color={input.trim() && !loading ? '#FFFFFF' : '#A0AEC0'} />
            </button>
          </form>
          <div style={{ fontSize: '10px', color: '#A0AEC0', marginTop: '8px', textAlign: 'center' }}>
            Powered by AWS Strand Agent + ChromaDB RAG
          </div>
        </div>
      </div>

      {/* Bounce keyframes (injected inline) */}
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.5; }
          40% { transform: translateY(-5px); opacity: 1; }
        }
      `}</style>
    </>
  );
}
