import { useEffect, useState } from "react";
import { fetchStudentById, updateStudent } from "../../../api/students.api";
import { fetchEnrollments } from "../../../api/enrollments.api";
import { getStudentId } from "../../../auth/session";
import profileAvatar from "../../../assets/images/student-avatar-profile.png";
import "./StudentProfile.css";

function buildEmpty(id) {
  return {
    id, name: "", fullName: "", email: "", phone: "", age: null,
    bio: "", skills: "", learningGoals: "", location: "",
    website: "", linkedin: "", avatarUrl: "",
  };
}

function toNumOrNull(v) { const n = Number(v); return Number.isNaN(n) ? null : n; }

function fmtDate(d) {
  if (!d) return "—";
  try { return new Date(d).toLocaleDateString("en-GB", { month: "short", year: "numeric" }); }
  catch { return d; }
}

function buildAchievements(enrollments) {
  const list = [];
  if (enrollments.length > 0)
    list.push({ icon: "🎓", title: "First Enrollment", desc: `Enrolled in ${enrollments[0].courseTitle || "a course"}` });
  const completed = enrollments.filter((e) => e.status === "completed");
  if (completed.length > 0)
    list.push({ icon: "🏆", title: "Course Completed", desc: `Finished ${completed[0].courseTitle || "a course"}` });
  const halfway = enrollments.find((e) => (e.progress || 0) >= 50 && e.status !== "completed");
  if (halfway)
    list.push({ icon: "⚡", title: "Halfway There", desc: `${halfway.progress}% through ${halfway.courseTitle || "a course"}` });
  return list;
}

export default function StudentProfile() {
  const studentId = getStudentId();
  const [profile,     setProfile]     = useState(null);
  const [draft,       setDraft]       = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [isEditing,   setIsEditing]   = useState(false);
  const [loading,     setLoading]     = useState(true);
  const [saving,      setSaving]      = useState(false);
  const [success,     setSuccess]     = useState(false);
  const [error,       setError]       = useState("");

  useEffect(() => {
    let isMounted = true;
    if (!studentId) { setLoading(false); return; }
    async function load() {
      try {
        const [s, e] = await Promise.all([
          fetchStudentById(studentId).catch(() => null),
          fetchEnrollments(`?studentId=${encodeURIComponent(studentId)}`).catch(() => []),
        ]);
        if (!isMounted) return;
        const data = (s && typeof s === "object") ? s : buildEmpty(studentId);
        setProfile(data);
        setDraft(data);
        setEnrollments(Array.isArray(e) ? e : []);
      } catch {
        if (isMounted) { const empty = buildEmpty(studentId); setProfile(empty); setDraft(empty); }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [studentId]);

  function handleChange(e) {
    const { name, value } = e.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSave() {
    setError(""); setSuccess(false);
    const displayName = draft?.fullName?.trim() || draft?.name?.trim();
    if (!displayName) { setError("Display name is required."); return; }
    setSaving(true);
    try {
      const payload = {
        ...draft,
        age:      toNumOrNull(draft.age),
        name:     displayName,
        fullName: displayName,
      };
      const updated = await updateStudent(studentId, payload);
      setProfile(updated || payload);
      setDraft(updated || payload);
      setIsEditing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="spLoading">Loading profile…</div>;

  const displayName    = profile?.fullName || profile?.name || "—";
  const avatarSrc      = profile?.avatarUrl || profileAvatar;
  const skills         = (profile?.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
  const completedCount = enrollments.filter((e) => e.status === "completed").length;
  const achievements   = buildAchievements(enrollments);

  return (
    <div className="spPage">
      {success && <div className="spSuccess">Profile saved successfully!</div>}
      {error   && <div className="spError">{error}</div>}

      {/* ── Header ── */}
      <div className="spHeader">
        <div className="spHeaderLeft">
          <div className="spAvatarWrap">
            <img src={avatarSrc} alt={displayName} className="spAvatarImg"
              onError={(e) => { e.target.src = profileAvatar; }} />
            {isEditing ? (
              <div className="spAvatarEditOverlay" title="Paste image URL in Photo field below">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              </div>
            ) : (
              <div className="spAvatarBadge">
                <svg width="10" height="10" fill="#fff" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
              </div>
            )}
          </div>

          <div className="spHeaderInfo">
            {isEditing ? (
              <>
                <input
                  name="fullName"
                  value={draft?.fullName || ""}
                  onChange={handleChange}
                  className="spInput spNameInput"
                  placeholder="Your full name (e.g. Alex Thompson)"
                />
              </>
            ) : (
              <h1 className="spName">{displayName}</h1>
            )}
            <p className="spTitle">
              {profile?.bio?.split(".")[0] || (isEditing ? "" : <span className="spMutedText">No title yet — click Edit Profile</span>)}
            </p>
            <div className="spMeta">
              <span className="spMetaItem">
                <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                {profile?.location || "—"}
              </span>
              <span className="spMetaItem">
                <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                Joined {fmtDate(profile?.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="spHeaderRight">
          <div className="spRankCard">
            <div className="spRankLabel">CERTIFICATIONS</div>
            <div className="spRankName">
              {completedCount > 0 ? `${completedCount} Completed` : "None yet"}
            </div>
            <div className="spRankCerts">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#22c55e" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>
              {enrollments.length} course{enrollments.length !== 1 ? "s" : ""} enrolled
            </div>
          </div>
          {!isEditing ? (
            <button type="button" className="spEditBtn" onClick={() => setIsEditing(true)}>Edit Profile</button>
          ) : (
            <div className="spEditBtns">
              <button type="button" className="spSaveBtn" onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
              <button type="button" className="spCancelBtn" onClick={() => { setIsEditing(false); setDraft(profile); }}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Body row ── */}
      <div className="spBodyRow">
        <div className="spBodyLeft">
          {/* Bio */}
          <div className="card spBioCard">
            <h3 className="spCardTitle">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
              Personal Bio
            </h3>
            {!isEditing ? (
              profile?.bio
                ? <p className="spBioText">{profile.bio}</p>
                : <p className="spMutedText">No bio yet. Click Edit Profile to tell us about yourself.</p>
            ) : (
              <textarea name="bio" value={draft?.bio || ""} onChange={handleChange}
                className="spInput spTextarea" rows={5} placeholder="Tell us about yourself…" />
            )}
          </div>

          {/* Skills */}
          <div className="card spSkillsCard">
            <h3 className="spCardTitle">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
              Skills Acquired
            </h3>
            {!isEditing ? (
              skills.length > 0
                ? <div className="spSkillTags">{skills.map((sk, i) => <span key={i} className="spSkillTag">{sk}</span>)}</div>
                : <p className="spMutedText">No skills added yet. Click Edit Profile to add your skills.</p>
            ) : (
              <input type="text" name="skills" value={draft?.skills || ""} onChange={handleChange}
                className="spInput" placeholder="e.g. React, Design, Python (comma-separated)" />
            )}
          </div>
        </div>

        <div className="spBodyRight">
          {/* Contact */}
          <div className="card spContactCard">
            <h3 className="spCardTitle">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
              Contact
            </h3>
            {!isEditing ? (
              <div className="spContactList">
                <div className="spContactRow"><span className="spContactLabel">Email</span><span className="spContactVal">{profile?.email || "—"}</span></div>
                <div className="spContactRow"><span className="spContactLabel">Website</span><span className="spContactVal">{profile?.website || "—"}</span></div>
                <div className="spContactRow"><span className="spContactLabel">Location</span><span className="spContactVal">{profile?.location || "—"}</span></div>
                <div className="spContactRow"><span className="spContactLabel">LinkedIn</span><span className="spContactVal">{profile?.linkedin || "—"}</span></div>
              </div>
            ) : (
              <>
                <label className="spFieldLabel">Email</label>
                <input name="email" value={draft?.email || ""} onChange={handleChange} className="spInput" style={{ marginBottom: 10 }} />
                <label className="spFieldLabel">Phone</label>
                <input name="phone" value={draft?.phone || ""} onChange={handleChange} className="spInput" style={{ marginBottom: 10 }} />
                <label className="spFieldLabel">Location</label>
                <input name="location" value={draft?.location || ""} onChange={handleChange} className="spInput" style={{ marginBottom: 10 }} />
                <label className="spFieldLabel">Website</label>
                <input name="website" value={draft?.website || ""} onChange={handleChange} className="spInput" style={{ marginBottom: 10 }} placeholder="https://yoursite.com" />
                <label className="spFieldLabel">LinkedIn</label>
                <input name="linkedin" value={draft?.linkedin || ""} onChange={handleChange} className="spInput" placeholder="linkedin.com/in/yourname" />
              </>
            )}
          </div>

          {/* Learning Goals */}
          <div className="spGoalsCard">
            <div className="spGoalsHeader">
              <h3 className="spGoalsTitleText">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                Learning Goals
              </h3>
            </div>
            {!isEditing ? (
              profile?.learningGoals
                ? <p className="spGoalsText">{profile.learningGoals}</p>
                : <p className="spGoalsMuted">No goals set yet. Click Edit Profile to add your learning goals.</p>
            ) : (
              <textarea name="learningGoals" value={draft?.learningGoals || ""} onChange={handleChange}
                className="spInput spTextarea" rows={4} placeholder="What do you want to achieve? e.g. Master React, Get a UX job…" />
            )}
            {!isEditing && (
              <button type="button" className="spUpdateGoalsBtn" onClick={() => setIsEditing(true)}>Update Goals</button>
            )}
          </div>

          {/* Profile photo — only visible in edit mode */}
          {isEditing && (
            <div className="card spAvatarCard">
              <h3 className="spCardTitle">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                Profile Photo
              </h3>
              <label className="spFieldLabel">Image URL</label>
              <input
                name="avatarUrl"
                value={draft?.avatarUrl || ""}
                onChange={handleChange}
                className="spInput"
                placeholder="https://example.com/your-photo.jpg"
              />
              {draft?.avatarUrl && (
                <img src={draft.avatarUrl} alt="Preview" className="spAvatarPreview"
                  onError={(e) => { e.target.style.display = "none"; }} />
              )}
              <p className="spAvatarHint">Paste a public image URL. Leave blank to keep the default avatar.</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Recent Achievements ── */}
      <div className="card spAchievements">
        <div className="spAchHeader">
          <h3 className="spCardTitle" style={{ marginBottom: 0 }}>Recent Achievements</h3>
        </div>
        {achievements.length === 0 ? (
          <p className="spMutedText" style={{ margin: 0 }}>
            No achievements yet. Enroll in a course to get started!
          </p>
        ) : (
          <div className="spAchGrid">
            {achievements.map((a) => (
              <div key={a.title} className="spAchCard">
                <div className="spAchIcon">{a.icon}</div>
                <div className="spAchName">{a.title}</div>
                <div className="spAchDesc">{a.desc}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
