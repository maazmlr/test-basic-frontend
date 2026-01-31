import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  markTaskComplete,
  type Task,
  getTaskLists,
  type TaskList,
  shareTaskList,
  unshareTaskList,
  getShares,
  type Share,
  getUsers,
  type User,
} from "../services/tasks";
import { useAuth } from "../contexts/AuthContext";

const TaskListDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const listId = parseInt(id!);
  const { user } = useAuth();
  const [list, setList] = useState<TaskList | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    status: "pending" as const,
  });
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [shares, setShares] = useState<Share[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [shareEmail, setShareEmail] = useState("");
  const [sharePermission, setSharePermission] = useState<"view" | "edit">(
    "view",
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [listId]);

  const loadData = async () => {
    try {
      const [listsData, tasksData, sharesData, usersData] = await Promise.all([
        getTaskLists(),
        getTasks(listId),
        getShares(listId),
        getUsers(),
      ]);
      const currentList = listsData.find((l) => l.id === listId);
      setList(currentList || null);
      setTasks(tasksData);
      setShares(sharesData);
      setUsers(usersData);
    } catch (error) {
      console.error("Failed to load data", error);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    setLoading(true);
    try {
      await createTask(listId, newTask);
      setNewTask({ title: "", description: "", status: "pending" });
      loadData();
    } catch (error) {
      console.error("Failed to create task", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTask = async (taskId: number, updates: Partial<Task>) => {
    try {
      await updateTask(taskId, updates);
      loadData();
    } catch (error) {
      console.error("Failed to update task", error);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!confirm("Delete this task?")) return;
    try {
      await deleteTask(taskId);
      loadData();
    } catch (error) {
      console.error("Failed to delete task", error);
    }
  };

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareEmail.trim()) return;
    setLoading(true);
    try {
      await shareTaskList(listId, shareEmail, sharePermission);
      setShareEmail("");
      loadData();
    } catch (error) {
      console.error("Failed to share", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnshare = async (userId: number) => {
    if (!confirm("Remove access?")) return;
    try {
      await unshareTaskList(listId, userId);
      loadData();
    } catch (error) {
      console.error("Failed to unshare", error);
    }
  };

  const isOwner = list?.ownerId === user?.id;
  const canEdit = isOwner || list?.permission === "edit";

  return (
    <div>
      <div className="mb-4">
        <Link to="/tasks" className="text-blue-500 hover:underline">
          &larr; Back to Task Lists
        </Link>
      </div>
      <h2 className="text-xl font-semibold mb-4">{list?.title}</h2>

      {canEdit && (
        <>
          <form onSubmit={handleCreateTask} className="mb-6 p-4 border rounded">
            <h3 className="font-medium mb-2">Add New Task</h3>
            <input
              type="text"
              value={newTask.title}
              onChange={(e) =>
                setNewTask({ ...newTask, title: e.target.value })
              }
              placeholder="Task title"
              className="w-full px-3 py-2 border rounded mb-2"
              required
            />
            <textarea
              value={newTask.description}
              onChange={(e) =>
                setNewTask({ ...newTask, description: e.target.value })
              }
              placeholder="Description (optional)"
              className="w-full px-3 py-2 border rounded mb-2"
            />
            <select
              value={newTask.status}
              onChange={(e) =>
                setNewTask({ ...newTask, status: e.target.value as any })
              }
              className="px-3 py-2 border rounded mb-2"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-green-500 text-white rounded disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add Task"}
            </button>
          </form>

          {isOwner && (
            <div className="mb-6 p-4 border rounded">
              <h3 className="font-medium mb-2">Share Task List</h3>
              <form onSubmit={handleShare} className="flex mb-4">
                <input
                  type="email"
                  value={shareEmail}
                  onChange={(e) => setShareEmail(e.target.value)}
                  placeholder="User email"
                  className="flex-1 px-3 py-2 border rounded-l"
                  required
                />
                <select
                  value={sharePermission}
                  onChange={(e) =>
                    setSharePermission(e.target.value as "view" | "edit")
                  }
                  className="px-3 py-2 border"
                >
                  <option value="view">View</option>
                  <option value="edit">Edit</option>
                </select>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-purple-500 text-white rounded-r disabled:opacity-50"
                >
                  Share
                </button>
              </form>
              <div>
                <h4 className="font-medium mb-2">Shared With:</h4>
                {shares.map((share) => (
                  <div
                    key={share.id}
                    className="flex justify-between items-center p-2 border rounded mb-1"
                  >
                    <span>
                      {share.email} ({share.permission})
                    </span>
                    <button
                      onClick={() => handleUnshare(share.id)}
                      className="text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div className="space-y-2">
        {tasks.map((task) => (
          <div key={task.id} className="border p-4 rounded">
            {editingTask?.id === task.id ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleUpdateTask(task.id, {
                    title: editingTask.title,
                    description: editingTask.description,
                    status: editingTask.status,
                  });
                  setEditingTask(null);
                }}
                className="space-y-2"
              >
                <input
                  type="text"
                  value={editingTask.title}
                  onChange={(e) =>
                    setEditingTask({ ...editingTask, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded"
                  required
                />
                <textarea
                  value={editingTask.description || ""}
                  onChange={(e) =>
                    setEditingTask({
                      ...editingTask,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded"
                />
                <select
                  value={editingTask.status}
                  onChange={(e) =>
                    setEditingTask({
                      ...editingTask,
                      status: e.target.value as any,
                    })
                  }
                  className="px-3 py-2 border rounded"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
                <div className="flex space-x-2">
                  <button
                    type="submit"
                    className="px-3 py-1 bg-blue-500 text-white rounded"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTask(null)}
                    className="px-3 py-1 bg-gray-500 text-white rounded"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4
                      className={`font-medium ${task.status === "completed" ? "line-through text-gray-500" : ""}`}
                    >
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className="text-sm text-gray-600 mt-1">
                        {task.description}
                      </p>
                    )}
                    <span
                      className={`text-xs px-2 py-1 rounded ${task.status === "completed" ? "bg-green-100 text-green-800" : task.status === "in_progress" ? "bg-yellow-100 text-yellow-800" : "bg-gray-100 text-gray-800"}`}
                    >
                      {task.status}
                    </span>
                  </div>
                  {canEdit && (
                    <div className="flex space-x-1 ml-2">
                      <button
                        onClick={() =>
                          handleUpdateTask(task.id, {
                            status:
                              task.status === "completed"
                                ? "pending"
                                : "completed",
                          })
                        }
                        className={`px-2 py-1 text-xs rounded ${task.status === "completed" ? "bg-gray-500 text-white" : "bg-green-500 text-white"}`}
                      >
                        {task.status === "completed"
                          ? "Mark Pending"
                          : "Mark Complete"}
                      </button>
                      <button
                        onClick={() => setEditingTask(task)}
                        className="px-2 py-1 text-xs bg-blue-500 text-white rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="px-2 py-1 text-xs bg-red-500 text-white rounded"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskListDetail;
