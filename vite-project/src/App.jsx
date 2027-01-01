
import axios from "axios";
import { useEffect, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import './App.css'

function App() {
  const [todoItems, setTodoItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newTodo, setNewTodo] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("Work");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function getTodoItems() {
      try {
        const response = await axios.get("http://localhost:3000/todo");
        setTodoItems(response.data.data || []);
      } catch (requestError) {
        setError("Could not load your todos. Make sure the API is running.");
        console.error(requestError);
      } finally {
        setLoading(false);
      }
    }

    getTodoItems();
  }, []);

  async function addTodo(event) {
    event.preventDefault();
    const title = newTodo.trim();

    if (!title) return;

    setSaving(true);
    setError("");

    try {
      const response = await axios.post("http://localhost:3000/todo", {
        todoitems: title,
        priority,
        category,
        status: "Pending",
      });
      setTodoItems((current) => [...current, response.data.data]);
      setNewTodo("");
    } catch (requestError) {
      setError("Could not add the todo.");
      console.error(requestError);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTodo(todo) {
    const completed = todo.status?.toLowerCase() === "completed";
    const nextStatus = completed ? "Pending" : "Completed";

    setTodoItems((current) =>
      current.map((item) =>
        item.id === todo.id ? { ...item, status: nextStatus } : item
      )
    );

    try {
      await axios.patch(`http://localhost:3000/todo/${todo.id}`, {
        status: nextStatus,
      });
    } catch (requestError) {
      setTodoItems((current) =>
        current.map((item) => (item.id === todo.id ? todo : item))
      );
      setError("Could not update the todo.");
      console.error(requestError);
    }
  }

  async function deleteTodo(todo) {
    setTodoItems((current) => current.filter((item) => item.id !== todo.id));

    try {
      await axios.delete(`http://localhost:3000/todo/${todo.id}`);
    } catch (requestError) {
      setTodoItems((current) => [...current, todo]);
      setError("Could not delete the todo.");
      console.error(requestError);
    }
  }

  return (
    <main className="todo-app">
      <section className="todo-card">
        <header className="todo-header">
          <div>
            <p className="eyebrow">My workspace</p>
            <h1>Todo List</h1>
          </div>
          <span className="todo-count">
            {todoItems.length} {todoItems.length === 1 ? "task" : "tasks"}
          </span>
        </header>

        <form className="todo-form" onSubmit={addTodo}>
          <input
            className="todo-input"
            value={newTodo}
            onChange={(event) => setNewTodo(event.target.value)}
            placeholder="What needs to be done?"
            aria-label="Todo title"
          />
          <select
            className="todo-select"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            aria-label="Priority"
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <select
            className="todo-select"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Category"
          >
            <option>Work</option>
            <option>Personal</option>
            <option>Study</option>
          </select>
          <button className="add-button" type="submit" disabled={saving}>
            <Plus size={16} aria-hidden="true" />
            {saving ? "Adding..." : "Add todo"}
          </button>
        </form>

        {loading && <p className="status-message">Loading todos...</p>}
        {error && <p className="status-message status-error">{error}</p>}

        {!loading && !error && todoItems.length === 0 && (
          <p className="status-message empty-message">
            <span>✓</span>
            No todos yet. Add your first task above.
          </p>
        )}

        <section className="todo-list" aria-label="Todo items">
          {todoItems.map((todo, index) => {
            const title = todo.todoitems || todo.title || todo.name || "Untitled task";
            const status = todo.status || "Pending";
            const priorityLabel = todo.priority || "Medium";
            const categoryLabel = todo.category || "Personal";
            const completed = status.toLowerCase() === "completed";

            return (
              <article className={`todo-item ${completed ? "is-completed" : ""}`} key={todo.id || index}>
                <button
                  className={`todo-check ${completed ? "completed" : ""}`}
                  type="button"
                  onClick={() => toggleTodo(todo)}
                  aria-label={completed ? `Mark ${title} incomplete` : `Mark ${title} complete`}
                >
                  {completed && (
                    <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                  )}
                </button>
                <div className="todo-content">
                  <h2 className={completed ? "todo-completed" : ""}>{title}</h2>
                  <div className="todo-meta">
                    <span className={`badge priority priority-${priorityLabel.toLowerCase()}`}>
                      {priorityLabel}
                    </span>
                    <span className="badge category">{categoryLabel}</span>
                    <span className={`status-text ${completed ? "status-completed" : ""}`}>
                      {completed ? "Completed" : status}
                    </span>
                  </div>
                </div>
                <button
                  className="delete-button"
                  type="button"
                  onClick={() => deleteTodo(todo)}
                  aria-label={`Delete ${title}`}
                  title="Delete todo"
                >
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </section>
      </section>
    </main>
  );
}

export default App;