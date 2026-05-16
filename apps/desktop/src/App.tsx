import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DietPage } from './pages/DietPage';
import { ExercisePage } from './pages/ExercisePage';
import { SocialPage } from './pages/SocialPage';
import { SleepPage } from './pages/SleepPage';
import { StressPage } from './pages/StressPage';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/social" replace />} />
        <Route path="/diet" element={<DietPage />} />
        <Route path="/exercise" element={<ExercisePage />} />
        <Route path="/social" element={<SocialPage />} />
        <Route path="/sleep" element={<SleepPage />} />
        <Route path="/stress" element={<StressPage />} />
      </Routes>
    </Layout>
  );
}

export default App;
