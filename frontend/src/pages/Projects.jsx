import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

const EMPTY_STATS = { todo: 0, inProgress: 0, done: 0 };

export function Projects() {
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadPage = useCallback(async () => {
    setError("");
    try {
      const [projectData, dashboardData] = await Promise.all([
        api.getProjects(),
        api.getDashboard(),
      ]);
      setProjects(projectData);
      setStats(dashboardData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const created = await api.createProject({ name, description });
      setProjects((current) => [created, ...current]);
      setName("");
      setDescription("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project) {
    if (!window.confirm(`Delete "${project.name}" and all its tasks?`)) return;
    setError("");
    try {
      await api.deleteProject(project.id);
      setProjects((current) => current.filter((item) => item.id !== project.id));
      await loadPage();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Your projects</h1>
          <p className="muted">A clear view of what you’re working on.</p>
        </div>
      </section>

      <section className="stats-grid" aria-label="Task status summary">
        <StatCard label="To do" value={stats.todo} tone="violet" />
        <StatCard label="In progress" value={stats.inProgress} tone="blue" />
        <StatCard label="Done" value={stats.done} tone="green" />
      </section>

      {error && <p className="notice notice-error" role="alert">{error}</p>}

      <section className="content-section">
        <div className="section-heading">
          <div>
            <h2>Projects</h2>
            <p className="muted">Organize tasks around the work that matters.</p>
          </div>
        </div>

        <form className="project-form panel" onSubmit={handleCreate}>
          <div className="project-form-heading">
            <div className="form-icon">+</div>
            <div>
              <h3>Create a project</h3>
              <p className="muted">Start with a name and a short description.</p>
            </div>
          </div>
          <div className="project-form-fields">
            <label>
              Project name
              <input
                maxLength={150}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Website refresh"
                required
                value={name}
              />
            </label>
            <label>
              Description
              <input
                maxLength={2000}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What is this project about?"
                value={description}
              />
            </label>
            <button className="button button-primary create-button" disabled={saving} type="submit">
              {saving ? "Creating…" : "Create project"}
            </button>
          </div>
        </form>

        {loading ? (
          <div className="empty-state">Loading your projects…</div>
        ) : projects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-illustration">✦</div>
            <h3>Your next big thing starts here</h3>
            <p className="muted">Create a project above to start adding and organizing tasks.</p>
          </div>
        ) : (
          <div className="project-grid">
            {projects.map((project) => (
              <article className="project-card panel" key={project.id}>
                <div className="project-card-top">
                  <div className="project-icon">{project.name.charAt(0).toUpperCase()}</div>
                  <button
                    aria-label={`Delete ${project.name}`}
                    className="icon-button danger-hover"
                    onClick={() => handleDelete(project)}
                    title="Delete project"
                    type="button"
                  >
                    <TrashIcon />
                  </button>
                </div>
                <h3>{project.name}</h3>
                <p className="project-description">
                  {project.description || "No description yet."}
                </p>
                <div className="project-card-footer">
                  <span>{project.taskCount} {project.taskCount === 1 ? "task" : "tasks"}</span>
                  <Link className="button button-quiet button-small" to={`/projects/${project.id}`}>
                    Open <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function StatCard({ label, value, tone }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-top">
        <span>{label}</span>
        <span aria-hidden="true" className="stat-dot" />
      </div>
      <strong>{value}</strong>
      <span className="stat-caption">tasks</span>
    </article>
  );
}

function TrashIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
      <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  );
}
