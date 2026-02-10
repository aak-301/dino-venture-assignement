import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { VideoProvider } from './context/VideoContext';
import { HomePage } from './pages/HomePage';
import { VideoPlayerOverlay } from './components/VideoPlayerOverlay';

function App() {
  return (
    <BrowserRouter>
      <VideoProvider>
        {/* Main content: visible and scrollable when player is docked (overlay is z-50, this stays below) */}
        <main className="relative z-0 min-h-screen">
          <Routes>
            <Route path="/" element={<HomePage />} />
          </Routes>
        </main>

        {/* Global Player Overlay - when minimized, only the mini-player box is on top; home list remains visible */}
        <VideoPlayerOverlay />
      </VideoProvider>
    </BrowserRouter>
  );
}

export default App;
