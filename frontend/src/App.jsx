import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router-dom';
import ScrollToTop from './components/shared/ScrollToTop';
import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ className: 'bg-white text-slate-900 shadow-lg', duration: 3000 }} />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
