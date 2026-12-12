import { useState } from "react";
import { Link } from "react-router-dom";

// A simple airplane drawing (SVG) so you don't need any image files.
function PlaneIcon({ size = 64, color = "#ffffff", rotate = 0 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
    </svg>
  );
}

function HomePage() {
  // useState lets the page remember what the user types in the search box.
  const [search, setSearch] = useState({
    from: "",
    to: "",
    date: "",
    passengers: 1,
  });

  // Runs every time the user types in any input.
  const handleChange = (e) => {
    setSearch({ ...search, [e.target.name]: e.target.value });
  };

  // Runs when "Search Flights" is clicked. Connect your backend API here later.
  const handleSearch = (e) => {
    e.preventDefault();
    console.log("Searching flights:", search);
    alert(`Searching flights from ${search.from} to ${search.to}`);
  };

  

  const features = [
    {
      icon: "🔍",
      title: "Search Flights",
      text: "Compare routes, timings and prices across airlines in seconds.",
    },
    {
      icon: "💺",
      title: "Book Seats",
      text: "Pick your favourite window or aisle seat with an easy seat map.",
    },
    {
      icon: "📡",
      title: "Live Flight Status",
      text: "Track departures, arrivals and delays in real time.",
    },
  ];

  return (
    <div className="home">
      {/* All the CSS for this page lives here, so you only need this one file */}
      <style>{`
        * { box-sizing: border-box; }
        .home {
          font-family: "Segoe UI", Roboto, Arial, sans-serif;
          color: #1e293b;
          background: #f8fafc;
          min-height: 100vh;
        }

        /* ---------- Navbar ---------- */
        .nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 40px;
          background: #ffffff;
          box-shadow: 0 2px 10px rgba(0,0,0,0.06);
          position: sticky;
          top: 0;
          z-index: 10;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 22px;
          font-weight: 700;
          color: #0b5ed7;
          text-decoration: none;
        }
        .nav-links { display: flex; gap: 12px; }
        .btn {
          padding: 10px 22px;
          border-radius: 8px;
          font-size: 15px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          border: 2px solid #0b5ed7;
          transition: all 0.2s;
        }
        .btn-outline { color: #0b5ed7; background: transparent; }
        .btn-outline:hover { background: #e7f0ff; }
        .btn-solid { color: #fff; background: #0b5ed7; }
        .btn-solid:hover { background: #0948a8; border-color: #0948a8; }

        /* ---------- Hero ---------- */
        .hero {
          position: relative;
          overflow: hidden;
          padding: 80px 40px 140px;
          text-align: center;
          color: #fff;
          background: linear-gradient(135deg, #0b5ed7 0%, #38bdf8 100%);
        }
        .hero h1 { font-size: 46px; margin: 0 0 12px; }
        .hero p { font-size: 19px; margin: 0 auto; max-width: 560px; opacity: 0.95; }
        .hero-cta { margin-top: 28px; display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
        .hero .btn-white { background: #fff; color: #0b5ed7; border-color: #fff; }
        .hero .btn-white:hover { background: #e7f0ff; }
        .hero .btn-ghost { background: transparent; color: #fff; border-color: #fff; }
        .hero .btn-ghost:hover { background: rgba(255,255,255,0.15); }
        .plane-1 { position: absolute; top: 40px; left: 6%; opacity: 0.25; }
        .plane-2 { position: absolute; bottom: 70px; right: 7%; opacity: 0.3; }
        .plane-3 { position: absolute; top: 90px; right: 20%; opacity: 0.15; }

        /* ---------- Search card ---------- */
        .search-card {
          max-width: 900px;
          margin: -70px auto 0;
          background: #fff;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 10px 30px rgba(15, 23, 42, 0.15);
          position: relative;
          z-index: 2;
        }
        .search-card h3 { margin: 0 0 16px; }
        .search-form {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
          gap: 14px;
          align-items: end;
        }
        .field label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
          margin-bottom: 6px;
        }
        .field input {
          width: 100%;
          padding: 11px 12px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: 15px;
        }
        .field input:focus {
          outline: none;
          border-color: #0b5ed7;
          box-shadow: 0 0 0 3px rgba(11, 94, 215, 0.15);
        }
        .search-btn {
          padding: 12px;
          border: none;
          border-radius: 8px;
          background: #f97316;
          color: #fff;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.2s;
        }
        .search-btn:hover { background: #ea580c; }

        /* ---------- Features ---------- */
        .section { max-width: 1000px; margin: 0 auto; padding: 70px 24px 40px; text-align: center; }
        .section h2 { font-size: 30px; margin: 0 0 8px; }
        .section .sub { color: #64748b; margin: 0 0 36px; }
        .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; }
        .card {
          background: #fff;
          border-radius: 14px;
          padding: 28px 22px;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.07);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .card:hover { transform: translateY(-6px); box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12); }
        .card .icon { font-size: 40px; margin-bottom: 12px; }
        .card h3 { margin: 0 0 8px; }
        .card p { margin: 0; color: #64748b; line-height: 1.5; }

        /* ---------- Call to action ---------- */
        .cta {
          margin: 40px auto 60px;
          max-width: 900px;
          padding: 40px 24px;
          border-radius: 16px;
          text-align: center;
          color: #fff;
          background: linear-gradient(135deg, #0f172a, #1e3a8a);
        }
        .cta h2 { margin: 0 0 10px; }
        .cta p { margin: 0 0 22px; opacity: 0.85; }

        /* ---------- Footer ---------- */
        .footer { text-align: center; padding: 20px; color: #94a3b8; font-size: 14px; }

        /* ---------- Mobile ---------- */
        @media (max-width: 600px) {
          .nav { padding: 12px 16px; }
          .hero { padding: 50px 20px 120px; }
          .hero h1 { font-size: 32px; }
          .btn { padding: 8px 14px; font-size: 14px; }
        }
      `}</style>

      {/* ---------- Navbar ---------- */}
      <nav className="nav">
        <Link to="/" className="logo">
          <PlaneIcon size={28} color="#0b5ed7" rotate={45} />
          SkyBook
        </Link>
        <div className="nav-links">
          <Link to="/login" className="btn btn-outline">
            Login
          </Link>
          <Link to="/register" className="btn btn-solid">
            Register
          </Link>
        </div>
      </nav>

      {/* ---------- Hero ---------- */}
      <header className="hero">
        <div className="plane-1"><PlaneIcon size={90} rotate={45} /></div>
        <div className="plane-2"><PlaneIcon size={130} rotate={30} /></div>
        <div className="plane-3"><PlaneIcon size={60} rotate={60} /></div>

        <h1>Airplane Booking System</h1>
        <p>Search flights, book seats, and track live flight status.</p>

        <div className="hero-cta">
          <Link to="/register" className="btn btn-white">
            Register User
          </Link>
          <Link to="/login" className="btn btn-ghost">
            Login User
          </Link>
        </div>
      </header>

      {/* ---------- Search card ---------- */}
      <form className="search-card" onSubmit={handleSearch}>
        <h3>✈️ Find your flight</h3>
        <div className="search-form">
          <div className="field">
            <label>From</label>
            <input
              name="from"
              value={search.from}
              onChange={handleChange}
              placeholder="e.g. Trivandrum"
              required
            />
          </div>
          <div className="field">
            <label>To</label>
            <input
              name="to"
              value={search.to}
              onChange={handleChange}
              placeholder="e.g. Delhi"
              required
            />
          </div>
          <div className="field">
            <label>Date</label>
            <input
              type="date"
              name="date"
              value={search.date}
              onChange={handleChange}
              required
            />
          </div>
          <div className="field">
            <label>Passengers</label>
            <input
              type="number"
              name="passengers"
              min="1"
              max="9"
              value={search.passengers}
              onChange={handleChange}
            />
          </div>
          <button type="submit" className="search-btn">
            Search Flights
          </button>
        </div>
      </form>

      {/* ---------- Features ---------- */}
      <section className="section">
        <h2>Why fly with us?</h2>
        <p className="sub">Everything you need for a smooth journey, in one place.</p>
        <div className="cards">
          {features.map((f) => (
            <div className="card" key={f.title}>
              <div className="icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Call to action ---------- */}
      <section className="cta">
        <h2>Ready to take off?</h2>
        <p>Create your free account and book your next trip in minutes.</p>
        <Link to="/register" className="btn btn-white" style={{ background: "#fff", color: "#0b5ed7", borderColor: "#fff" }}>
          Get Started
        </Link>
      </section>

      <footer className="footer">
        © {new Date().getFullYear()} SkyBook – Airplane Booking System
      </footer>
    </div>
  );
}

export default HomePage;