import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../../api/auth.api";
import { setSession } from "../../auth/session";
import loginBg from "../../assets/images/login-bg.png";
import "./auth.css";

export default function Login() {
  const navigate = useNavigate();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Email and password are required."); return; }
    setLoading(true);
    try {
      const res = await login(email, password);
      setSession({ token: res.token, userId: res.user.id, role: res.user.role, studentId: res.user.studentId || null, email: res.user.email });
      if (res.user.role === "admin") navigate("/admin/dashboard",   { replace: true });
      else                           navigate("/student/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="lgPage">
      <div className="lgSplit">

        {/* ── Left: form panel ── */}
        <div className="lgLeft">
          <div className="lgFormWrap">

            <div className="lgBrand">
              <div className="lgBrandIcon">
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z"/>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0112 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/>
                </svg>
              </div>
              <span className="lgBrandName">SkillHub</span>
            </div>

            <h1 className="lgTitle">Welcome back</h1>
            <p className="lgSubtitle">Sign in to continue your learning journey.</p>

            <form onSubmit={handleSubmit} className="lgForm">
              {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

              <div className="lgField">
                <label className="lgLabel">EMAIL ADDRESS</label>
                <div className="lgInputWrap">
                  <input className="lgInput" type="email" value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com" autoComplete="email" />
                  <span className="lgInputIcon">
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                  </span>
                </div>
              </div>

              <div className="lgField">
                <div className="lgLabelRow">
                  <label className="lgLabel">PASSWORD</label>
                  <a href="#forgot" className="lgForgot">Forgot Password?</a>
                </div>
                <div className="lgInputWrap">
                  <input className="lgInput" type={showPass ? "text" : "password"} value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••" autoComplete="current-password" />
                  <button type="button" className="lgEyeBtn" onClick={() => setShowPass((p) => !p)}>
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      {showPass
                        ? <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                        : <><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></>
                      }
                    </svg>
                  </button>
                </div>
              </div>

              <label className="lgRemember">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="lgCheckbox" />
                <span className="lgRememberText">Remember me for <strong>30 days</strong></span>
              </label>

              <button type="submit" className="lgSubmitBtn" disabled={loading}>
                {loading ? "Signing in…" : "Sign In to Dashboard →"}
              </button>
            </form>

            <div className="lgAltLink">
              Don't have an account?{" "}
              <Link to="/signup" className="lgAltA">Sign up for free</Link>
            </div>
          </div>
        </div>

        {/* ── Right: branded panel ── */}
        <div className="lgRight">
          <div className="lgOrb lgOrb1" />
          <div className="lgOrb lgOrb2" />
          <div className="lgOrb lgOrb3" />
          <div className="lgRightContent">
            <div className="lgRightBadge">LEARNING PLATFORM</div>
            <h2 className="lgRightTitle">Your skills journey<br />continues here.</h2>
            <p className="lgRightSub">
              Pick up right where you left off. Your courses,<br />
              progress, and achievements are all waiting for you.
            </p>

            <div className="lgHighlights">
              <div className="lgHighlight"><span>✓</span> Track your progress across all courses</div>
              <div className="lgHighlight"><span>✓</span> Access your certificates and achievements</div>
              <div className="lgHighlight"><span>✓</span> Resume lessons right where you stopped</div>
            </div>

            <div className="lgStats">
              <div className="lgStat">
                <div className="lgStatNum">10K+</div>
                <div className="lgStatLabel">Learners</div>
              </div>
              <div className="lgStatDivider" />
              <div className="lgStat">
                <div className="lgStatNum">500+</div>
                <div className="lgStatLabel">Courses</div>
              </div>
              <div className="lgStatDivider" />
              <div className="lgStat">
                <div className="lgStatNum">4.9★</div>
                <div className="lgStatLabel">Rating</div>
              </div>
            </div>

            <div className="lgPhotoBg">
              <img src={loginBg} alt="" className="lgPhotoBgImg" />
              <div className="lgPhotoOverlay" />
              <div className="lgPhotoText">
                <div className="lgPhotoTitle">World-class learning, anywhere</div>
                <div className="lgPhotoSub">On any device, at your own pace</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
