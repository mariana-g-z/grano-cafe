import { Navigate, Route, Routes } from 'react-router-dom';
import ClientPage from './pages/ClientPage';
import KitchenPage from './pages/KitchenPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ClientPage />} />
      <Route path="/cocina" element={<KitchenPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
