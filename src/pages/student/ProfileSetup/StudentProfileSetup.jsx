import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchStudentById, updateStudent } from "../../../api/students.api";
import { getStudentId } from "../../../auth/session";
import "./StudentProfileSetup.css";

const STEPS = ["Personal Info", "About You", "Done"];

export default function StudentProfileSetup() {
  const navigate   = useNavigate();
  const STUDENT_ID = getStudentId();

  const [step,    setStep]    = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState("");

  const [form, setForm] = useState({
    fullName:      "",
    avatarUrl:     "",
    location:      "",
    bio:           "",
    skills:        "",
    learningGoals: "",
  });

  /* Pre-fill name from what was entered at signup */
  useEffect(() => {
    if (!STUDENT_ID) { setLoading(false); return; }
    fetchStudentById(STUDENT_ID)
      .then((s) => {
        if (s) setForm((prev) => ({ ...prev, fullName: s.fullName || s.name || "" }));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [STUDENT_ID]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function nextStep() {
    if (step === 0 && !form.fullName.trim()) { setError("Please enter your name."); return; }
    setError("");
    setStep((s) => s + 1);
  }

  async function handleFinish() {
    setSaving(true);
    setError("");
    try {
      await updateStudent(STUDENT_ID, {
        fullName:      form.fullName.trim(),
        name:          form.fullName.trim(),
        avatarUrl:     form.avatarUrl.trim(),
        location:      form.location.trim(),
        bio:           form.bio.trim(),
        skills:        form.skills.trim(),
        learningGoals: form.learningGoals.trim(),
      });
      navigate("/student/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Failed to save profile. You can update it later.");
    } finally {
      setSaving(false);
    }
  }

  function handleSkip() {
    navigate("/student/dashboard", { replace: true });
  }

  if (loading) return <div className="psPage"><div className="psLoading">Loading…</div></div>;

  return (
    <div className="psPage">
      {/* Header */}
      <div className="psTopBar">
        <div className="psLogo">SkillHub</div>
        <button type="button" className="psSkipTop" onClick={handleSkip}>Skip for now →</button>
      </div>

      <div className="psBody">
        {/* Left info panel */}
        <div className="psLeft">
          <div className="psWelcome">
            <div className="psWelcomeIcon">🎓</div>
            <h1 className="psWelcomeTitle">Welcome to SkillHub!</h1>
            <p className="psWelcomeSub">
              Set up your profile so instructors and fellow learners know who you are.
              It only takes a minute — you can always edit this later.
            </p>
          </div>

          <div className="psStepList">
            {STEPS.map((label, i) => (
              <div key={label} className={`psStepItem${i === step ? " psStepActive" : ""}${i < step ? " psStepDone" : ""}`}>
                <div className="psStepDot">
                  {i < step
                    ? <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                    : <span>{i + 1}</span>
                  }
                </div>
                <span className="psStepLabel">{label}</span>
              </div>
            ))}
          </div>

          <div className="psBenefits">
            <div className="psBenefit"><span>✓</span> Personalized course recommendations</div>
            <div className="psBenefit"><span>✓</span> Your name shown on certificates</div>
            <div className="psBenefit"><span>✓</span> Connect with the learning community</div>
          </div>
        </div>

        {/* Right form card */}
        <div className="psRight">
          <div className="psCard">
            {/* Progress bar */}
            <div className="psProgress">
              <div className="psProgressFill" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>

            {error && <div className="psError">{error}</div>}

            {/* ── Step 0: Personal Info ── */}
            {step === 0 && (
              <div className="psStep">
                <h2 className="psStepTitle">Personal Information</h2>
                <p className="psStepSub">Let's start with the basics.</p>

                <div className="psField">
                  <label className="psLabel">Full Name *</label>
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    className="psInput"
                    placeholder="e.g. Alex Thompson"
                  />
                </div>

                <div className="psField">
                  <label className="psLabel">Profile Photo URL</label>
                  <input
                    name="avatarUrl"
                    value={form.avatarUrl}
                    onChange={handleChange}
                    className="psInput"
                    placeholder="https://example.com/your-photo.jpg"
                  />
                  <span className="psHint">Paste any public image link. Leave blank to use the default avatar.</span>
                  {form.avatarUrl && (
                    <img
                      src={form.avatarUrl}
                      alt="Preview"
                      className="psAvatarPreview"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  )}
                </div>

                <div className="psField">
                  <label className="psLabel">Location</label>
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    className="psInput"
                    placeholder="e.g. New York, USA"
                  />
                </div>

                <div className="psActions">
                  <button type="button" className="psNextBtn" onClick={nextStep}>
                    Continue →
                  </button>
                  <button type="button" className="psSkipBtn" onClick={handleSkip}>Skip setup</button>
                </div>
              </div>
            )}

            {/* ── Step 1: About You ── */}
            {step === 1 && (
              <div className="psStep">
                <h2 className="psStepTitle">About You</h2>
                <p className="psStepSub">Help us understand your learning goals.</p>

                <div className="psField">
                  <label className="psLabel">Short Bio</label>
                  <textarea
                    name="bio"
                    value={form.bio}
                    onChange={handleChange}
                    className="psInput psTextarea"
                    rows={3}
                    placeholder="Tell us a bit about yourself and your background…"
                  />
                </div>

                <div className="psField">
                  <label className="psLabel">Skills</label>
                  <input
                    name="skills"
                    value={form.skills}
                    onChange={handleChange}
                    className="psInput"
                    placeholder="e.g. React, Python, Design (comma-separated)"
                  />
                  <span className="psHint">Separate skills with commas.</span>
                </div>

                <div className="psField">
                  <label className="psLabel">Learning Goals</label>
                  <textarea
                    name="learningGoals"
                    value={form.learningGoals}
                    onChange={handleChange}
                    className="psInput psTextarea"
                    rows={3}
                    placeholder="What do you want to achieve? e.g. Get a frontend job, Master data science…"
                  />
                </div>

                <div className="psActions">
                  <button type="button" className="psBackBtn" onClick={() => setStep(0)}>← Back</button>
                  <button type="button" className="psNextBtn" onClick={nextStep}>
                    Continue →
                  </button>
                </div>
              </div>
            )}

            {/* ── Step 2: Done ── */}
            {step === 2 && (
              <div className="psStep psDoneStep">
                <div className="psDoneIcon">🎉</div>
                <h2 className="psStepTitle">You're all set!</h2>
                <p className="psStepSub">Here's a summary of your profile.</p>

                <div className="psSummary">
                  {form.avatarUrl && (
                    <img src={form.avatarUrl} alt="Avatar" className="psSummaryAvatar"
                      onError={(e) => { e.target.style.display = "none"; }} />
                  )}
                  <div className="psSummaryName">{form.fullName}</div>
                  {form.location && <div className="psSummaryDetail">📍 {form.location}</div>}
                  {form.bio      && <div className="psSummaryDetail psSummaryBio">{form.bio}</div>}
                  {form.skills   && (
                    <div className="psSummarySkills">
                      {form.skills.split(",").map((s) => s.trim()).filter(Boolean).map((sk) => (
                        <span key={sk} className="psSummarySkillTag">{sk}</span>
                      ))}
                    </div>
                  )}
                  {form.learningGoals && <div className="psSummaryDetail" style={{ marginTop: 8 }}>🎯 {form.learningGoals}</div>}
                </div>

                {error && <div className="psError" style={{ marginTop: 12 }}>{error}</div>}

                <div className="psActions">
                  <button type="button" className="psBackBtn" onClick={() => setStep(1)}>← Edit</button>
                  <button type="button" className="psFinishBtn" onClick={handleFinish} disabled={saving}>
                    {saving ? "Saving…" : "Go to Dashboard →"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
