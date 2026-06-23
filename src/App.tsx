import { Router as WouterRouter, Switch, Route } from "wouter";
import Home from "@/pages/Home";
function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-sm text-black/30 tracking-widest uppercase">Page not found</p>
    </div>
  );
}
function App() {
  return (
    <WouterRouter>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </WouterRouter>
  );
}
export default App;
