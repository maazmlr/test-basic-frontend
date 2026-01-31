import "./App.css";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import PublicLayout from "./layouts/PublicLayout";
import ProtectedLayout from "./layouts/ProtectedLayout";

function AppContent() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <ProtectedLayout /> : <PublicLayout />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
