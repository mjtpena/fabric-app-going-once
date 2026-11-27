import { Route, Routes } from 'react-router-dom';

import { AboutPage } from './pages/AboutPage';
import { AuctioneersBookPage } from './pages/AuctioneersBookPage';
import { CataloguePage } from './pages/CataloguePage';
import { HammerLogPage } from './pages/HammerLogPage';
import { HomePage } from './pages/HomePage';
import { PaddlePage } from './pages/PaddlePage';
import { ReceiptsPage } from './pages/ReceiptsPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/paddle" element={<PaddlePage />} />
      <Route path="/catalogue" element={<CataloguePage />} />
      <Route path="/book" element={<AuctioneersBookPage />} />
      <Route path="/hammer" element={<HammerLogPage />} />
      <Route path="/receipts" element={<ReceiptsPage />} />
      <Route path="/about" element={<AboutPage />} />
    </Routes>
  );
}
