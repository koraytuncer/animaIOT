import { AppRoutes } from '@/routes/AppRoutes';
import { ButtonDefaults, Toaster, TooltipProvider } from '@repo/ui';

function App() {
  return (
    <ButtonDefaults size="sm">
      <TooltipProvider>
        <AppRoutes />
        <Toaster />
      </TooltipProvider>
    </ButtonDefaults>
  );
}

export default App;
