import TopNav from './TopNav';
import AgentChatPanel from '../insights/AgentChatPanel';

export default function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <TopNav />
      <main className="page-content">
        {children}
      </main>
      <AgentChatPanel />
    </div>
  );
}
