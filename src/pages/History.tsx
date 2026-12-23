import '../App.css';
import { WorkHistoryMap } from '../components/WorkHistoryMap/WorkHistoryMap';
import { useDocumentTitle } from '../utils/useDocumentTitle';
import './History.css';

export const History = () => {
  useDocumentTitle('Work History Map - Brandon Bae');

  return (
    <div className="history-page history-route">
      <div className="history-page-shell">
        <WorkHistoryMap />
      </div>
    </div>
  );
};
