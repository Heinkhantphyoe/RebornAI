import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { RebornProvider } from './context/RebornContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ScannerPage } from './pages/ScannerPage';
import { ResultsPage } from './pages/ResultsPage';
import { StudioPage } from './pages/StudioPage';

export function App() {
  return (
    <BrowserRouter>
      <RebornProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/scan" element={<ScannerPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/studio" element={<StudioPage />} />
          </Routes>
        </Layout>
      </RebornProvider>
    </BrowserRouter>
  );
}

export default App;
