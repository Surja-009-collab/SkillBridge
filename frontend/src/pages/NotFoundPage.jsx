import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16">
      <Card className="w-full max-w-lg p-8 shadow-xl text-center space-y-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative inline-block"
        >
          <h1 className="text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600 select-none">
            404
          </h1>
          <p className="absolute bottom-4 left-0 right-0 text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
            Page Not Found
          </p>
        </motion.div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">Lost in transition?</h2>
          <p className="text-slate-600">
            The page you are looking for doesn't exist, has been moved, or is temporarily unavailable.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <Button variant="outline" icon={ArrowLeft} onClick={() => navigate(-1)}>
            Go Back
          </Button>
          <Button icon={Home} onClick={() => navigate('/')}>
            Back to Home
          </Button>
        </div>
      </Card>
    </div>
  );
}
