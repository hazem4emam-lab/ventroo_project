import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedRole = searchParams.get("role") === "professional" ? "professional" : "customer";

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: selectedRole,
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || "Registration failed");
        return;
      }

      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("user", JSON.stringify(data.user));
      navigate("/dashboard", { replace: true });
    } catch {
      setMessage("Cannot connect to the server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page register-page">
      <main className="auth-card">
        <Link className="auth-brand" to="/">🔧 Ventro</Link>
        <h2>Create your account</h2>
        <p>Join Ventro as a {form.role === "professional" ? "service professional" : "customer"}.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="register-name">Full name</label>
          <input id="register-name" name="name" placeholder="Your full name"
            value={form.name} onChange={handleChange} required />

          <label htmlFor="register-email">Email address</label>
          <input id="register-email" name="email" type="email" placeholder="you@example.com"
            value={form.email} onChange={handleChange} required />

          <label htmlFor="register-password">Password</label>
          <input id="register-password" name="password" type="password"
            placeholder="At least 8 characters" minLength={8}
            value={form.password} onChange={handleChange} required />

          <label htmlFor="register-role">Account type</label>
          <select id="register-role" name="role" value={form.role} onChange={handleChange}>
            <option value="customer">Customer — I need a service</option>
            <option value="professional">Professional — I offer services</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>
        {message && <p role="alert">{message}</p>}
        <p>Already registered? <Link to="/login">Log in</Link></p>
        <Link className="auth-back" to="/get-started">← Change account type</Link>
      </main>
    </div>
  );
}

export default Register;
