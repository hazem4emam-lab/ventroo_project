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
import BookProfessional from "./pages/BookProfessional.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import ManageRequests from "./pages/ManageRequests.jsx";
import Reviews from "./pages/Reviews.jsx";
import ProfessionalReviewsPage from "./pages/ProfessionalReviewsPage.jsx";
import Favorites from "./pages/Favorites.jsx";
import "./App.css";
import "./Dashboard.css";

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
  const navigate = useNavigate();
  const user = currentUser();
  const loggedIn = Boolean(sessionStorage.getItem("token") && user);

  function logout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  return (
    <header className="site-header ventro-topbar">
      <Link to="/" className="site-logo">🔧 Ventro</Link>
      <nav className="site-links" aria-label="Main navigation">
        {loggedIn ? (
          <>
            <span className="topbar-role">
              {user.role === "professional" ? "Professional" : "Customer"}
            </span>
            <button className="topbar-logout" onClick={logout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/">Home</Link>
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

// Simple built-in SVG icons: no additional dependencies required.
function DashboardIcon({ name }) {
  const paths = {
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.7 4.7" /></>,
    heart: <path d="M20.8 8.3c0 4.3-8.8 10.5-8.8 10.5S3.2 12.6 3.2 8.3a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z" />,
    calendar: <><rect x="3.5" y="5.5" width="17" height="15" rx="2" /><path d="M7.5 3v5M16.5 3v5M3.5 10h17M8.5 14h2M13.5 14h2M8.5 17.5h2" /></>,
    star: <path d="m12 2.5 3 6.2 6.9 1-5 4.9 1.2 6.9-6.1-3.2-6.1 3.2 1.2-6.9-5-4.9 6.9-1 3-6.2Z" />,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12c5 3 13 3 18 0M11 13h2" /></>,
    inbox: <><path d="M4.5 4.5h15l2 10v5h-19v-5l2-10Z" /><path d="M2.5 14.5H9l1.5 2h3l1.5-2h6.5" /></>,
    check: <><rect x="3.5" y="3.5" width="17" height="17" rx="3" /><path d="m8 12.2 2.7 2.7 5.5-6" /></>,
    message: <><path d="M20.5 11.5a8 8 0 0 1-8 8H5l1.2-4A8 8 0 1 1 20.5 11.5Z" /><path d="M8 11.5h9M8 15h5" /></>,
  };

  return (
    <svg viewBox="0 0 24 24" width="25" height="25" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" focusable="false">
      {paths[name] || paths.star}
    </svg>
  );
}

const customerCards = [
  { icon: "search", title: "Explore Experts", detail: "Find your specialist", to: "/professionals" },
  { icon: "heart", title: "Saved Workers", detail: "Your favourites", soon: true },
  { icon: "calendar", title: "My Bookings", detail: "Track your services", to: "/bookings" },
  { icon: "star", title: "My Reviews", detail: "Your feedback", to: "/reviews" },
];

const professionalCards = [
  { icon: "briefcase", title: "My Professional Profile", detail: "Manage your skills and profile", to: "/professional/profile" },
  { icon: "inbox", title: "Incoming Requests", detail: "Requests from customers", to: "/professional/requests" },
  { icon: "check", title: "Manage Jobs", detail: "Accept and complete services", to: "/professional/requests" },
  { icon: "message", title: "Customer Reviews", detail: "Feedback on your work", to: "/professional/reviews" },
];

function Dashboard() {
  const user = currentUser();
  const token = sessionStorage.getItem("token");
  if (!user || !token) return <Navigate to="/login" replace />;

  const professional = user.role === "professional";
  const cards = professional ? professionalCards : customerCards;
  const greeting = user.name?.trim() || (professional ? "Professional" : "Customer");

  return (
    <div className="dashboard-shell ventro-dashboard-shell">
      <Header />
      <main className="dashboard-page ventro-dashboard-page">
        <section className={`ventro-welcome ${professional ? "welcome-professional" : "welcome-customer"}`}>
          <div className="ventro-welcome-copy">
            <span className="ventro-welcome-kicker">
              VENTRO {professional ? "PROFESSIONAL" : "CUSTOMER"} HUB
            </span>
            <h1>Welcome back, {greeting}! <span className="greeting-wave" aria-hidden="true">👋</span></h1>
            <p>
              {professional
                ? "Your skills deserve to be seen. Manage your profile and grow with every completed job."
                : "Your home deserves the best. Find trusted experts and manage every service in one place."}
            </p>
            <div className="welcome-caption">
              <span className="welcome-check" aria-hidden="true">✓</span>
              {professional ? "Your work, your customers, one platform." : "Your home services, simplified."}
            </div>
          </div>
          <div className="welcome-sparkle" aria-hidden="true">✧</div>
        </section>

        <section className="ventro-dashboard-features" aria-label={professional ? "Professional features" : "Customer features"}>
          {cards.map((card) => {
            const content = (
              <>
                <span className="feature-icon"><DashboardIcon name={card.icon}/></span>
                <span className="feature-title">{card.title}</span>
                <span className="feature-description">{card.detail}</span>
                <span className={card.to ? "feature-action" : "feature-coming"}>
                  {card.to ? "Open feature →" : "Coming soon"}
                </span>
              </>
            );
            return card.to ? (
              <Link to={card.to} className="ventro-feature-card" key={card.title}>{content}</Link>
            ) : (
              <div className="ventro-feature-card feature-disabled" aria-disabled="true" key={card.title}>
                {content}
              </div>
            );
          })}
        </section>
        <p className="dashboard-footnote">Ventro · Connecting skills with needs</p>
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
        <Route path="/book/:professionalId" element={<ProtectedRoute role="customer"><BookProfessional /></ProtectedRoute>} />
        <Route path="/bookings" element={<ProtectedRoute role="customer"><MyBookings /></ProtectedRoute>} />
        <Route path="/professional/requests" element={<ProtectedRoute role="professional"><ManageRequests /></ProtectedRoute>} />
        <Route path="/reviews" element={<ProtectedRoute role="customer"><Reviews /></ProtectedRoute>} />
        <Route path="/professional/reviews" element={<ProtectedRoute role="professional"><ProfessionalReviewsPage /></ProtectedRoute>} />
        <Route path="/professional/profile" element={<ProtectedRoute role="professional"><ProfessionalProfile /></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute role="customer"><Favorites /></ProtectedRoute>} />
        <Route path="/professional/favorites" element={<ProtectedRoute role="professional"><Favorites /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
