import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import ExaminerScoring from '@/pages/examiner/Scoring';
import Candidates from '@/pages/admin/Candidates';
import Avoidance from '@/pages/admin/Avoidance';
import Scores from '@/pages/admin/Scores';
import CandidateResult from '@/pages/candidate/Result';

function ProtectedRoute({
  role,
  children,
}: {
  role: 'examiner' | 'admin' | 'candidate';
  children: React.ReactNode;
}) {
  const currentUser = useStore((s) => s.currentUser);
  if (!currentUser) return <Navigate to="/" replace />;
  if (currentUser.role !== role) return <Navigate to="/" replace />;
  if (role === 'candidate') return <>{children}</>;
  return <Layout>{children}</Layout>;
}

export default function App() {
  const currentUser = useStore((s) => s.currentUser);

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={currentUser ? <Navigate to={`/${currentUser.role === 'admin' ? 'admin/candidates' : currentUser.role === 'examiner' ? 'examiner/scoring' : 'candidate/result'}`} replace /> : <Login />}
        />
        <Route
          path="/examiner/scoring"
          element={
            <ProtectedRoute role="examiner">
              <ExaminerScoring />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/candidates"
          element={
            <ProtectedRoute role="admin">
              <Candidates />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/avoidance"
          element={
            <ProtectedRoute role="admin">
              <Avoidance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/scores"
          element={
            <ProtectedRoute role="admin">
              <Scores />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate/result"
          element={
            <ProtectedRoute role="candidate">
              <CandidateResult />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}
