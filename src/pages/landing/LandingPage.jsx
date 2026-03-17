import { useState } from "react";
import { Link } from "react-router-dom";
import heroImg        from "../../assets/images/landing-hero-bg.png";
import course1Img     from "../../assets/images/landing-popular-course-1.png";
import course2Img     from "../../assets/images/landing-popular-course-2.png";
import course3Img     from "../../assets/images/landing-popular-course-3.png";
import avatarNode1    from "../../assets/images/node-79.png";
import avatarNode2    from "../../assets/images/node-109.png";
import avatarNode3    from "../../assets/images/node-139.png";
import avatarNode4    from "../../assets/images/node-169.png";
import "./LandingPage.css";

const POPULAR_COURSES = [
  {
    id: 1, img: course1Img, category: "Design", rating: 4.4,
    title: "Product Design Masters",
    desc: "Learn the end-to-end process of designing world-class digital products and interfaces.",
    weeks: 8, price: 499,
  },
  {
    id: 2, img: course2Img, category: "Advanced", rating: 4.5,
    title: "Advanced Full-Stack Systems",
    desc: "Explore scalable architectures and solid modern frameworks with our focus on fundamentals.",
    weeks: 12, price: 899,
  },
  {
    id: 3, img: course3Img, category: "Business", rating: 4.4,
    title: "Strategic Data Analytics",
    desc: "Harness the power of data to drive decision making and business growth in the modern economy.",
    weeks: 6, price: 240,
  },
];

const STATS = [
  { num: "98%",  label: "Success Rate"   },
  { num: "500+", label: "Expert Mentors" },
  { num: "20k+", label: "Course Modules" },
  { num: "15",   label: "Online Courses" },
];

const STEPS = [
  { num: "01", icon: "✦", title: "Sign Up",        desc: "Create a free student account in under a minute." },
  { num: "02", icon: "⊞", title: "Browse Courses", desc: "Explore our growing catalogue of skills-based courses." },
  { num: "03", icon: "▶", title: "Enrol & Learn",  desc: "Enrol in courses and work through structured content." },
  { num: "04", icon: "◎", title: "Track Progress", desc: "Update your progress and earn completion status." },
];

const AVATARS = [avatarNode1, avatarNode2, avatarNode3, avatarNode4];

export default function LandingPage() {
  const [subscribed, setSubscribed] = useState(false);
  const [subEmail, setSubEmail]     = useState("");

  return (
    <div className="lp">

      {/* ── Navbar ── */}
      <header className="lpNav">
        <div className="lpNavInner">
          <Link to="/" className="lpLogo">SkillHub</Link>

          <nav className="lpNavLinks">
            <Link to="/student/courses" className="lpNavLink">Browse Courses</Link>
            <a href="#features"     className="lpNavLink">Features</a>
            <a href="#how-it-works" className="lpNavLink">How It Works</a>
            <a href="#cta"          className="lpNavLink">Community</a>
          </nav>

          <div className="lpNavActions">
            <Link to="/login"  className="lpNavLogin">Login</Link>
            <Link to="/signup" className="lpNavCta">Get Started</Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="lpHero">
        <div className="lpHeroOrb lpHeroOrb1" />
        <div className="lpHeroOrb lpHeroOrb2" />
        <div className="lpHeroOrb lpHeroOrb3" />

        <div className="lpHeroLeft">
          <span className="lpHeroBadge">
            <span className="lpHeroBadgeDot" />
            INSPIRING EDUCATION
          </span>
          <h1 className="lpHeroH1">
            Master the Skills<br />That Define<br />
            <span className="lpHeroH1Accent">Your Future.</span>
          </h1>
          <p className="lpHeroP">
            SkillHub provides a world-class platform for lifelong learners.
            Access industry-leading courses, track your progress, and join a
            community of high achievers.
          </p>
          <div className="lpHeroBtns">
            <Link to="/student/courses" className="lpBtnPrimary">Explore All Courses</Link>
            <a href="#how-it-works"     className="lpBtnOutline">How It Works</a>
          </div>
          <div className="lpSocialProof">
            <div className="lpAvatarRow">
              {AVATARS.map((src, i) => (
                <img key={i} src={src} alt="" className="lpAvatarImg" style={{ zIndex: 4 - i }} />
              ))}
            </div>
            <span className="lpSocialText"><strong>700+</strong> professionals already learning</span>
          </div>
        </div>

        <div className="lpHeroRight">
          <div className="lpHeroVisual">
            <div className="lpHeroImgGlow" />
            <img src={heroImg} alt="SkillHub platform" className="lpHeroImg" />

            {/* Floating course card */}
            <div className="lpFloatingCard">
              <div className="lpFloatingIcon">🎨</div>
              <div>
                <div className="lpFloatingTitle">UI/UX Foundation Course</div>
                <div className="lpFloatingMeta">12 Lessons · Beginner</div>
              </div>
              <div className="lpFloatingProg">
                <div className="lpFloatingProgFill" />
              </div>
            </div>

            {/* Stats mini card */}
            <div className="lpFloatingStats">
              <div className="lpFloatStat">
                <span className="lpFloatStatNum">4.9</span>
                <span className="lpFloatStatStar">★</span>
              </div>
              <div className="lpFloatStatLabel">Average Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="lpStatsBar">
        {STATS.map((s, i) => (
          <div key={s.label} className="lpStatWrap">
            <div className="lpStatItem">
              <span className="lpStatNum">{s.num}</span>
              <span className="lpStatLabel">{s.label}</span>
            </div>
            {i < STATS.length - 1 && <div className="lpStatDivider" />}
          </div>
        ))}
      </section>

      {/* ── Popular Courses ── */}
      <section className="lpSection" id="features">
        <div className="lpSectionInner">
          <div className="lpSectionHead">
            <div>
              <div className="lpSectionBadge">FEATURED PROGRAMS</div>
              <h2 className="lpSectionTitle">Popular Courses</h2>
              <p className="lpSectionSub">
                Start your journey with our most sought-after programs, designed by
                industry experts to deliver real-world results.
              </p>
            </div>
            <Link to="/student/courses" className="lpViewAll">View All Programs →</Link>
          </div>

          <div className="lpCourseGrid">
            {POPULAR_COURSES.map((c) => (
              <div key={c.id} className="lpCourseCard">
                <div className="lpCourseThumb">
                  <img src={c.img} alt={c.title} className="lpThumbImg" />
                  <div className="lpThumbOverlay">
                    <span className="lpCourseCat">{c.category}</span>
                    <span className="lpCourseRating">★ {c.rating}</span>
                  </div>
                </div>
                <div className="lpCourseBody">
                  <h3 className="lpCourseTitle">{c.title}</h3>
                  <p className="lpCourseDesc">{c.desc}</p>
                  <div className="lpCourseFooter">
                    <span className="lpCourseDuration">🕐 {c.weeks} Weeks</span>
                    <span className="lpCoursePrice">${c.price}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="lpHowSection" id="how-it-works">
        <div className="lpSectionInner">
          <div className="lpHowHead">
            <div className="lpSectionBadge">SIMPLE PROCESS</div>
            <h2 className="lpSectionTitle" style={{ textAlign: "center", marginBottom: 8 }}>How It Works</h2>
            <p className="lpSectionSub" style={{ textAlign: "center" }}>Up and running in minutes</p>
          </div>
          <div className="lpStepsRow">
            {STEPS.map((s) => (
              <div key={s.num} className="lpStep">
                <div className="lpStepNum">{s.num}</div>
                <div className="lpStepTitle">{s.title}</div>
                <div className="lpStepDesc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="lpCta" id="cta">
        <div className="lpCtaInner">
          <div className="lpCtaLeft">
            <div className="lpCtaOrb lpCtaOrb1" />
            <div className="lpCtaOrb lpCtaOrb2" />
            <div className="lpCtaBadge">JOIN THE COMMUNITY</div>
            <h2 className="lpCtaTitle">Ready to accelerate<br />your career?</h2>
            <p className="lpCtaSub">
              Join over 12,000 students and start learning today with our flexible online programs.
            </p>
            <Link to="/signup" className="lpCtaBtn">Get Started for Free →</Link>
          </div>
          <div className="lpCtaRight">
            <div className="lpCtaRightIcon">📬</div>
            <h3 className="lpCtaRightTitle">Weekly Insights</h3>
            <p className="lpCtaRightSub">Get the latest course drops and career tips delivered to your inbox.</p>
            {subscribed ? (
              <div className="lpCtaSubscribed">✓ You're on the list!</div>
            ) : (
              <div className="lpCtaEmailRow">
                <input
                  className="lpCtaEmailInput"
                  type="email"
                  placeholder="Your email address"
                  value={subEmail}
                  onChange={(e) => setSubEmail(e.target.value)}
                />
                <button
                  type="button"
                  className="lpCtaEmailBtn"
                  onClick={() => { if (subEmail.includes("@")) setSubscribed(true); }}
                >→</button>
              </div>
            )}
            <div className="lpCtaRightNote">No spam, ever. Unsubscribe any time.</div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="lpFooter">
        <div className="lpFooterInner">
          <div className="lpFooterBrand">
            <span className="lpFooterLogo">SkillHub</span>
            <span className="lpFooterTagline">Lifelong learning, redefined.</span>
          </div>
          <div className="lpFooterLinks">
            <a href="#features">Privacy Policy</a>
            <a href="#features">Terms of Service</a>
            <a href="#features">Careers</a>
            <a href="#features">Support</a>
          </div>
        </div>
        <div className="lpFooterBottom">© 2024 SkillHub Academy. All rights reserved.</div>
      </footer>

    </div>
  );
}
