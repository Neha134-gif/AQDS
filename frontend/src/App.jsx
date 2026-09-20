import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import NewInspection from "./pages/NewInspection";
import InspectionResult from "./pages/InspectionResult";
import ReviewFindings from "./pages/ReviewFindings";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/inspection" element={<NewInspection />} />
        <Route path="/inspection/result" element={<InspectionResult />}/>
        <Route
  path="/inspection/review"
  element={<ReviewFindings />}
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;