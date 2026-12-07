import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";

const COLUMNS = [
  { status: "TODO", label: "To do", tone: "violet" },
  { status: "IN_PROGRESS", label: "In progress", tone: "blue" },
  { status: "DONE", label: "Done", tone: "green" },
];

export function Board() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadBoard = useCallback(async () => {
    setError("");
    try {
      const [projectData, taskData] = await Promise.all([
        api.getProject(id),
        api.getTasks(id),
      ]);
      setProject(projectData);
      setTasks(taskData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const created = await api.createTask(id, {
        title,
        description,
        priority,
        dueDate: dueDate || null,
      });
      setTasks((current) => [...current, created]);
      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
      setDueDate("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function moveTask(task, status) {
    setError("");
    try {
      const updated = await api.updateTask(task.id, { ...task, status });
      setTasks((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteTask(task) {
    setError("");
    try {
      await api.deleteTask(task.id);
      setTasks((current) => current.filter((item) => item.id !== task.id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) {
    return <main className="page-shell"><div className="empty-state">Loading your board…</div></main>;
  }

  return (
    <main className="page-shell board-shell">
      <div className="breadcrumbs">
        <Link to="/">Projects</Link>
        <span>/</span>
        <span>{project?.name || "Project board"}</span>
      </div>

      <section className="page-heading board-heading">
        <div>
          <p className="eyebrow">PROJECT BOARD</p>
          <h1>{project?.name || "Project"}</h1>
          <p className="muted">{project?.description || "Manage and move tasks through your workflow."}</p>
        </div>
      </section>

      {error && <p className="notice notice-error" role="alert">{error}</p>}

      <form className="task-form panel" onSubmit={handleCreate}>
        <div className="task-form-title">
          <div className="form-icon">+</div>
          <div>
            <h2>Add a task</h2>
            <p className="muted">Capture the next step for this project.</p>
          </div>
        </div>
        <div className="task-form-grid">
          <label className="task-title-field">
            Task title
            <input
              maxLength={200}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What needs to be done?"
              required
              value={title}
            />
          </label>
          <label className="task-description-field">
            Description
            <input
              maxLength={4000}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add a few details (optional)"
              value={description}
            />
          </label>
          <label>
            Priority
            <select onChange={(event) => setPriority(event.target.value)} value={priority}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </label>
          <label>
            Due date
            <input onChange={(event) => setDueDate(event.target.value)} type="date" value={dueDate} />
          </label>
          <button className="button button-primary add-task-button" disabled={saving} type="submit">
            {saving ? "Adding…" : "Add task"}
          </button>
        </div>
      </form>

      <section className="board-grid" aria-label="Tasks by status">
        {COLUMNS.map((column) => {
          const columnTasks = tasks.filter((task) => task.status === column.status);
          return (
            <section className={`board-column column-${column.tone}`} key={column.status}>
              <div className="column-heading">
                <div>
                  <span className="column-indicator" />
                  <h2>{column.label}</h2>
                </div>
                <span className="task-count">{columnTasks.length}</span>
              </div>
              <div className="column-tasks">
                {columnTasks.length === 0 ? (
                  <div className="column-empty">No tasks here yet</div>
                ) : (
                  columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      onDelete={() => deleteTask(task)}
                      onMove={(status) => moveTask(task, status)}
                      task={task}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </section>
    </main>
  );
}

function TaskCard({ task, onMove, onDelete }) {
  const overdue = task.dueDate
    && task.status !== "DONE"
    && task.dueDate < new Date().toISOString().slice(0, 10);
  const priorityLabel = task.priority.charAt(0) + task.priority.slice(1).toLowerCase();

  return (
    <article className={`task-card panel${overdue ? " task-overdue" : ""}`}>
      <div className="task-card-top">
        <span className={`priority-pill priority-${task.priority.toLowerCase()}`}>
          <span className="priority-dot" />{priorityLabel}
        </span>
        <button
          aria-label={`Delete ${task.title}`}
          className="icon-button danger-hover"
          onClick={onDelete}
          title="Delete task"
          type="button"
        >
          <TrashIcon />
        </button>
      </div>
      <h3>{task.title}</h3>
      {task.description && <p className="task-description">{task.description}</p>}
      {task.dueDate && (
        <p className={`due-date${overdue ? " due-date-overdue" : ""}`}>
          <CalendarIcon />
          {overdue ? "Overdue · " : "Due "}
          {new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      )}
      <label className="status-control">
        <span className="sr-only">Task status</span>
        <select onChange={(event) => onMove(event.target.value)} value={task.status}>
          {COLUMNS.map((column) => (
            <option key={column.status} value={column.status}>{column.label}</option>
          ))}
        </select>
      </label>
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

function CalendarIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="15" viewBox="0 0 20 20" width="15">
      <rect height="13" rx="2" stroke="currentColor" strokeWidth="1.5" width="14" x="3" y="4.5" />
      <path d="M6.5 2.5v4M13.5 2.5v4M3 8h14" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
    </svg>
  );
}
