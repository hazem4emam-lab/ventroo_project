import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import ProfessionalProfile from "./pages/ProfessionalProfile.jsx";
import BrowseProfessionals from "./pages/BrowseProfessionals.jsx";
import "./App.css";

const services = [
  { name: "Electricians", icon: "⚡" },
  { name: "Plumbers", icon: "💧" },
  { name: "Carpenters", icon: "🪚" },
  { name: "Painters", icon: "🎨" },
  { name: "AC Technicians", icon: "❄️" },
];

function currentUser() {
  try {
    return JSON.parse(sessionStorage.getItem("user"));
  } catch {
    return null;
  }
}

function ProtectedRoute({ role, children }) {
  const user = currentUser();
  const token = sessionStorage.getItem("token");

  if (!token || !user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;
  return children;
}

function Header() {
  const loggedIn = Boolean(sessionStorage.getItem("token") && currentUser());

  return (
    <header className="site-header">
      <Link to="/" className="site-logo">🔧 Ventro</Link>
      <nav className="site-links" aria-label="Main navigation">
        <Link to="/">Home</Link>
        {loggedIn ? (
          <Link to="/dashboard" className="primary-link">Dashboard</Link>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/get-started" className="primary-link">Get Started</Link>
          </>
        )}
      </nav>
    </header>
  );
}

function Home() {
  const [status, setStatus] = useState("Checking");

  useEffect(() => {
    fetch("http://localhost:3000/api/health")
      .then((res) => {
        if (!res.ok) throw new Error("Offline");
        return res.json();
      })
      .then((data) => setStatus(data.status === "ok" ? "Online" : "Offline"))
      .catch(() => setStatus("Offline"));
  }, []);

  return (
    <div className="home-page">
      <Header />
      <section className="hero-section">
        <div className="hero-inner">
          <span className="eyebrow">HOME SERVICES, MADE SIMPLE</span>
          <h1 id="project-name">Ventro</h1>
          <h2>Your Skills. Your Needs. One Platform.</h2>
          <p>
            Need a trusted worker? Or want to offer your skills?
            Ventro brings customers and service professionals together across Egypt.
          </p>
          <div className="hero-actions">
            <Link className="hero-button" to="/get-started">Get Started Your Way</Link>
            <a className="hero-button-secondary" href="#services">Explore Services</a>
          </div>
          <p className="backend-status" aria-live="polite">
            <span className={status === "Online" ? "status-dot" : "status-dot offline"} />
            Backend: {status}
          </p>
        </div>
      </section>

      <section id="services" className="services-section">
        <span className="section-eyebrow">OUR SERVICES</span>
        <h2>Everything your home needs</h2>
        <p>Connect with professionals for everyday home services.</p>
        <div className="service-grid">
          {services.map((service) => (
            <div className="service-item" key={service.name}>
              <span aria-hidden="true">{service.icon}</span>
              <h3>{service.name}</h3>
            </div>
          ))}
        </div>
      </section>

      <section className="how-section">
        <h2>One platform. Two ways to get started.</h2>
        <div className="how-grid">
          <div className="how-card">
            <span className="how-icon" aria-hidden="true">🏠</span>
            <h3>Looking for help?</h3>
            <p>Browse skilled professionals and arrange the service you need.</p>
            <Link to="/register?role=customer">Join as a Customer</Link>
          </div>
          <div className="how-card">
            <span className="how-icon" aria-hidden="true">🛠️</span>
            <h3>Have skills to offer?</h3>
            <p>Create your profile so customers can discover your services.</p>
            <Link to="/register?role=professional">Join as a Professional</Link>
          </div>
        </div>
      </section>
      <footer className="site-footer">Ventro · Connecting skills with needs</footer>
    </div>
  );
}

function GetStarted() {
  return (
    <div className="choice-page">
      <Header />
      <main className="choice-content">
        <span className="section-eyebrow">WELCOME TO VENTRO</span>
        <h1>How would you like to use Ventro?</h1>
        <p>Choose the option that best describes you.</p>
        <div className="choice-grid">
          <Link to="/register?role=customer" className="choice-card">
            <span className="choice-icon" aria-hidden="true">🔎</span>
            <h2>I Need a Service</h2>
            <p>Find and connect with trusted home-service professionals.</p>
            <span className="choice-cta">Continue as Customer →</span>
          </Link>
          <Link to="/register?role=professional" className="choice-card">
            <span className="choice-icon" aria-hidden="true">🧰</span>
            <h2>I Offer Services</h2>
            <p>Showcase your work, manage your profile and receive requests.</p>
            <span className="choice-cta">Continue as Professional →</span>
          </Link>
        </div>
        <p className="choice-footer">Already have an account? <Link to="/login">Log in</Link></p>
      </main>
    </div>
  );
}

const customerCards = [
  { icon: "🔎", title: "Browse Professionals", detail: "Discover real service profiles", to: "/professionals" },
  { icon: "❤️", title: "My Favourites", detail: "Save your favourite workers", soon: true },
  { icon: "📅", title: "My Requests", detail: "Book and track services", soon: true },
  { icon: "⭐", title: "My Reviews", detail: "Rate completed services", soon: true },
];

const professionalCards = [
  { icon: "🧰", title: "My Professional Profile", detail: "Create and update your profile", to: "/professional/profile" },
  { icon: "📥", title: "Incoming Requests", detail: "See new customer requests", soon: true },
  { icon: "✅", title: "Manage Jobs", detail: "Accept and complete requests", soon: true },
  { icon: "⭐", title: "Customer Reviews", detail: "See what customers say", soon: true },
];

function Dashboard() {
  const navigate = useNavigate();
  const user = currentUser();
  const token = sessionStorage.getItem("token");

  if (!user || !token) return <Navigate to="/login" replace />;

  const professional = user.role === "professional";
  const cards = professional ? professionalCards : customerCards;

  function logout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  return (
    <div className="dashboard-shell">
      <Header />
      <main className="dashboard-page">
        <div className="dashboard-heading">
          <span className="section-eyebrow">{professional ? "PROFESSIONAL HUB" : "CUSTOMER HUB"}</span>
          <h1>Welcome back, {user.name} 👋</h1>
          <p>
            {professional
              ? "Manage your professional presence and incoming service requests."
              : "Find the right expert for your home and manage your services."}
          </p>
        </div>
        <div className="dashboard-cards">
          {cards.map((card) => (
            card.to ? (
              <Link to={card.to} className="dashboard-card" key={card.title}>
                <span className="card-icon" aria-hidden="true">{card.icon}</span>
                <strong>{card.title}</strong>
                <span className="card-description">{card.detail}</span>
                <span className="card-link">Open →</span>
              </Link>
            ) : (
              <div className="dashboard-card card-pending" key={card.title}>
                <span className="card-icon" aria-hidden="true">{card.icon}</span>
                <strong>{card.title}</strong>
                <span className="card-description">{card.detail}</span>
                <span className="card-coming">Next integration step</span>
              </div>
            )
          ))}
        </div>
        <button className="logout-button" onClick={logout}>Log out</button>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/get-started" element={<GetStarted />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/professionals" element={<ProtectedRoute role="customer"><BrowseProfessionals /></ProtectedRoute>} />
        <Route path="/professional/profile" element={<ProtectedRoute role="professional"><ProfessionalProfile /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
