import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Home from "../pages/Home";
import TaskLists from "../pages/TaskLists";
import TaskListDetail from "../pages/TaskListDetail";

const ProtectedLayout: React.FC = () => {
  const { logout } = useAuth();

  return (
    <div className="p-6">
      <header className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">My App</h1>
        <button
          onClick={logout}
          className="px-3 py-1 border border-red-500 text-red-500 rounded hover:bg-red-500 hover:text-white"
        >
          Logout
        </button>
      </header>
      <main>
        <Routes>
          <Route path="/home" element={<Home />} />
          <Route path="/tasks" element={<TaskLists />} />
          <Route path="/tasks/:id" element={<TaskListDetail />} />
          <Route path="/" element={<Navigate to="/tasks" replace />} />
          <Route path="*" element={<Navigate to="/tasks" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export default ProtectedLayout;
