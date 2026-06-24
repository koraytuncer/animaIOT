import { AppRoutes } from '@/routes/AppRoutes';
import { Toaster, TooltipProvider } from '@repo/ui';

function App() {
  return (
    <TooltipProvider>
      <AppRoutes />
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
