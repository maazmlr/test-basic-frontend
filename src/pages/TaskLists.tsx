import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getTaskLists, createTaskList, type TaskList } from "../services/tasks";

const TaskLists: React.FC = () => {
  const navigate = useNavigate();
  const [lists, setLists] = useState<TaskList[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadLists();
  }, []);

  const loadLists = async () => {
    try {
      const data = await getTaskLists();
      setLists(data);
    } catch (error) {
      console.error("Failed to load task lists", error);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setLoading(true);
    try {
      const newList = await createTaskList(newTitle);
      setNewTitle("");
      navigate(`/tasks/${newList.id}`);
    } catch (error) {
      console.error("Failed to create task list", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">My Task Lists</h2>
      <form onSubmit={handleCreate} className="mb-6">
        <div className="flex">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New task list title"
            className="flex-1 px-3 py-2 border rounded-l"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-500 text-white rounded-r disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </form>
      <div className="space-y-2">
        {lists.map((list) => (
          <div
            key={list.id}
            className="border p-4 rounded flex justify-between items-center"
          >
            <div>
              <h3 className="font-medium">{list.title}</h3>
              {list.permission && (
                <span className="text-sm text-gray-500">
                  ({list.permission})
                </span>
              )}
            </div>
            <Link
              to={`/tasks/${list.id}`}
              className="text-blue-500 hover:underline"
            >
              View
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskLists;
