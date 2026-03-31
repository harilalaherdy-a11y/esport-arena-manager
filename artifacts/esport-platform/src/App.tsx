import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { FirebaseSetupBanner } from "@/components/FirebaseSetupBanner";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Tournaments from "@/pages/Tournaments";
import Payment from "@/pages/Payment";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, staleTime: 30000 },
  },
});

function Router() {
  return (
    <>
      <Navbar />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/connexion" component={Login} />
        <Route path="/inscription" component={Register} />
        <Route path="/tournois" component={Tournaments} />
        <Route path="/paiement/:id" component={Payment} />
        <Route path="/tableau-de-bord" component={Dashboard} />
        <Route path="/profil" component={Profile} />
        <Route path="/admin" component={Admin} />
        {/* Legacy English aliases */}
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/tournaments" component={Tournaments} />
        <Route path="/payment/:id" component={Payment} />
        <Route path="/dashboard" component={Dashboard} />
        <Route component={NotFound} />
      </Switch>
      <FirebaseSetupBanner />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
