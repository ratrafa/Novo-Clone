import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import SalesPage from './pages/SalesPage';
import QuizGate from './components/QuizGate/QuizGate';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={SalesPage} />
      <Route component={SalesPage} /> {/* Fallback to sales page */}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Router />
        <QuizGate />
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
