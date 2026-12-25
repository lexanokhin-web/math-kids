import { Navigate, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import './index.css';

const GradeSelect = lazy(() => import('./pages/GradeSelect/GradeSelect'));
const TopicList = lazy(() => import('./pages/TopicList/TopicList'));
const Playground = lazy(() => import('./pages/Playground/Playground'));

const App = () => (
    <Suspense fallback={<div className="page-loading" role="status" aria-label="Wird geladen" />}>
        <Routes>
            <Route index element={<GradeSelect />} />
            <Route path="grade/:gradeId" element={<TopicList />} />
            <Route path="grade/:gradeId/topic/:topicId/level/:levelId" element={<Playground />} />
            <Route path="*" element={<Navigate to="/mate" replace />} />
        </Routes>
    </Suspense>
);

export default App;
