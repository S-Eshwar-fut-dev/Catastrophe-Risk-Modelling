import { useState } from 'react';
import { Send } from 'lucide-react';
import { api } from '../../services/api';

export default function AgentChat() {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    setLoading(true);
    setResponse('');
    try {
      const result = await api.agent.query(query, { type: 'chat' });
      setResponse(result.response || JSON.stringify(result, null, 2));
    } catch (err) {
      setResponse(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container">
      {response && <div className="chat-response">{response}</div>}
      <form className="chat-input-wrapper" onSubmit={handleSubmit}>
        <input
          type="text"
          className="chat-input"
          placeholder="Ask the Agent — e.g., 'What is our exposure if the cyclone shifts 50km north?'"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={loading}
        />
        <button type="submit" className="btn btn-primary" disabled={loading} style={{ borderRadius: 6 }}>
          {loading ? <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <Send size={16} />}
        </button>
      </form>
    </div>
  );
}
