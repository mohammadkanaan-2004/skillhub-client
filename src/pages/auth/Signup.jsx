import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../../api/auth.api";
import { setSession } from "../../auth/session";
import signupBg   from "../../assets/images/signup-bg.png";
import "./auth.css";

const FEATURES = [
  {
    iconBg: "#DAE2FD", iconColor: "#1d4ed8",
    icon: <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>,
    title: "Expert Instructors",
    desc: "Learn from industry leaders who bring real-world experience to your screen.",
  },
  {
    iconBg: "#6FFBBE", iconColor: "#065f46",
    icon: <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>,
    title: "Verified Certificates",
    desc: "Earn credentials recognized by top employers and institutions worldwide.",
  },
  {
    iconBg: "#E2DFFF", iconColor: "#5B21B6",
    icon: <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>,
    title: "Lifetime Access",
    desc: "Once you enroll, the content is yours forever. Learn at your own pace.",
  },
  {
    iconBg: "#FFD9D5", iconColor: "#be123c",
    icon: <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>,
    title: "Peer Support",
    desc: "Join discussion forums and collaborate with fellow students across the globe.",
  },
];

export default function Signup() {
  const navigate = useNavigate();
  const [name,     setName]     = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [agree,    setAgree]    = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [showPass, setShowPass] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!name || !email || !password) { setError("All fields are required."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (!agree) { setError("Please agree to the Terms of Service."); return; }
    setLoading(true);
    try {
      const res = await signup(email, password, name);
      setSession({ token: res.token, userId: res.user.id, role: res.user.role, studentId: res.user.studentId || null, email: res.user.email });
      navigate("/student/setup-profile", { replace: true });
    } catch (err) {
      setError(err.message || "Signup failed. Try a different email.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="sgPage">
      {/* ── Navbar ── */}
      <header className="sgNav">
        <span className="sgNavLogo">SkillHub</span>
        <div className="sgNavRight">
          <span className="sgNavText">Already have an account?</span>
          <Link to="/login" className="sgNavLink">Login</Link>
        </div>
      </header>

      {/* ── Body ── */}
      <div className="sgBody">
        {/* ── Left panel ── */}
        <div className="sgLeft">
          <div className="sgOrb sgOrb1" />
          <div className="sgOrb sgOrb2" />
          <div className="sgOrb sgOrb3" />
          <div className="sgLeftContent">
            <h1 className="sgLeftTitle">
              Unlock Your Potential<br />with SkillHub.
            </h1>
            <p className="sgLeftSub">
              Join a global community of{" "}
              <span className="sgHighlight">lifelong learners</span> and{" "}
              <span className="sgHighlight">industry experts</span>.{" "}
              Your journey towards mastering new professional skills starts right here.
            </p>

            <div className="sgFeatureGrid">
              {FEATURES.map((f) => (
                <div key={f.title} className="sgFeatureCard">
                  <div className="sgFeatureIcon" style={{ background: f.iconBg, color: f.iconColor }}>
                    {f.icon}
                  </div>
                  <div>
                    <div className="sgFeatureTitle">{f.title}</div>
                    <div className="sgFeatureDesc">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="sgStats">
              <div className="sgStat">
                <div className="sgStatNum">10K+</div>
                <div className="sgStatLabel">Students</div>
              </div>
              <div className="sgStatDivider" />
              <div className="sgStat">
                <div className="sgStatNum">500+</div>
                <div className="sgStatLabel">Courses</div>
              </div>
              <div className="sgStatDivider" />
              <div className="sgStat">
                <div className="sgStatNum">4.9★</div>
                <div className="sgStatLabel">Rating</div>
              </div>
            </div>
          </div>

          {/* Photo strip */}
          <div className="sgPhotoBg">
            <img src={signupBg} alt="" className="sgPhotoBgImg" />
            <div className="sgPhotoOverlay" />
            <div className="sgPhotoText">
              <div className="sgPhotoTitle">Join a global learning community</div>
              <div className="sgPhotoSub">Learn, grow, and achieve your goals</div>
            </div>
          </div>
        </div>

        {/* ── Right form ── */}
        <div className="sgRight">
          <div className="sgCard">
            <div className="sgCardTitle">Create your account</div>
            <div className="sgCardSub">Start your 7-day free trial today.</div>

            <form onSubmit={handleSubmit} className="sgForm">
              {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

              <div className="sgField">
                <label className="sgLabel">FULL NAME</label>
                <input className="sgInput" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" autoComplete="name" />
              </div>

              <div className="sgField">
                <label className="sgLabel">EMAIL ADDRESS</label>
                <input className="sgInput" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" autoComplete="email" />
              </div>

              <div className="sgField">
                <label className="sgLabel">PASSWORD</label>
                <div className="sgInputWrap">
                  <input className="sgInput" type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
                  <button type="button" className="sgEyeBtn" onClick={() => setShowPass((p) => !p)}>
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      {showPass
                        ? <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                        : <><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></>
                      }
                    </svg>
                  </button>
                </div>
                <span className="sgInputHint">Must be at least 8 characters.</span>
              </div>

              <label className="sgCheckRow">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="sgCheckbox" />
                <span className="sgCheckText">
                  I agree to the <a href="#terms" className="sgCheckLink">Terms of Service</a> and{" "}
                  <a href="#privacy" className="sgCheckLink">Privacy Policy</a>.
                </span>
              </label>

              <button type="submit" className="sgSubmitBtn" disabled={loading}>
                {loading ? "Creating account…" : "Create Account"}
              </button>

            </form>

            <div className="sgAltLink">
              Already have an account?{" "}
              <Link to="/login" className="sgAltA">Sign in</Link>
            </div>

          </div>
        </div>
      </div>

      <footer className="sgFooter">
        <span>© 2024 SkillHub Inc. All rights reserved.</span>
        <div className="sgFooterLinks">
          <a href="#support">Support</a>
          <a href="#privacy">Privacy</a>
          <a href="#status">Status</a>
        </div>
      </footer>
    </div>
  );
}
