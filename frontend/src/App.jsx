import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext'; 
import { ThemeProvider } from './context/ThemeContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import AnalysisDetail from './pages/AnalysisDetail';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import JobMatch from './pages/JobMatch';
import InterviewChat from './pages/InterviewChat'; 
import Layout from './components/Layout';
import InterviewReport from './pages/InterviewReport';

function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/giris" element={<Login />} />
            <Route path="/kayit" element={<Register />} />

            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/gecmis" element={<History />} />
              <Route path="/rapor/:id" element={<AnalysisDetail />} />
              <Route path="/rapor" element={<AnalysisDetail />} />
              <Route path="/profil" element={<Profile />} />
              <Route path="/ayarlar" element={<Settings />} />
              <Route path="/is-uygunluk" element={<JobMatch />} />
              <Route path="/mulakat" element={<InterviewChat />} /> 
              <Route path="/mulakat-rapor" element={<InterviewReport />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </ThemeProvider>
    </LanguageProvider>
  );
}

export default App;