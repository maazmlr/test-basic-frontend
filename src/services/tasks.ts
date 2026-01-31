import api from "./api";

export interface TaskList {
  id: number;
  title: string;
  ownerId: number;
  permission?: "view" | "edit";
  createdAt: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: "pending" | "in_progress" | "completed";
  taskListId: number;
  createdAt: string;
}

export interface Share {
  id: number;
  userId: number;
  email: string;
  permission: "view" | "edit";
}

export interface User {
  id: number;
  email: string;
  name: string;
}

// Task Lists
export const getTaskLists = async (): Promise<TaskList[]> => {
  const response = await api.get("/tasks/lists");
  return response.data;
};

export const createTaskList = async (title: string): Promise<TaskList> => {
  const response = await api.post("/tasks/lists", { title });
  return response.data;
};

export const updateTaskList = async (
  id: number,
  title: string,
): Promise<TaskList> => {
  const response = await api.put(`/tasks/lists/${id}`, { title });
  return response.data;
};

export const deleteTaskList = async (id: number): Promise<void> => {
  await api.delete(`/tasks/lists/${id}`);
};

// Tasks
export const getTasks = async (listId: number): Promise<Task[]> => {
  const response = await api.get(`/tasks/lists/${listId}/tasks`);
  return response.data;
};

export const createTask = async (
  listId: number,
  task: Omit<Task, "id" | "taskListId" | "createdAt">,
): Promise<Task> => {
  const response = await api.post(`/tasks/lists/${listId}/tasks`, task);
  return response.data;
};

export const updateTask = async (
  id: number,
  updates: Partial<Pick<Task, "title" | "description" | "status">>,
): Promise<Task> => {
  const response = await api.put(`/tasks/${id}`, updates);
  return response.data;
};

export const deleteTask = async (id: number): Promise<void> => {
  await api.delete(`/tasks/${id}`);
};

export const markTaskComplete = async (
  id: number,
  complete: boolean,
): Promise<Task> => {
  const response = await api.put(`/tasks/${id}/complete`, { complete });
  return response.data;
};

// Sharing
export const shareTaskList = async (
  listId: number,
  email: string,
  permission: "view" | "edit",
): Promise<void> => {
  await api.post(`/tasks/lists/${listId}/share`, { email, permission });
};

export const unshareTaskList = async (
  listId: number,
  userId: number,
): Promise<void> => {
  await api.delete(`/tasks/lists/${listId}/share/${userId}`);
};

export const getShares = async (listId: number): Promise<Share[]> => {
  const response = await api.get(`/tasks/lists/${listId}/shares`);
  return response.data;
};

// Users
export const getUsers = async (): Promise<User[]> => {
  const response = await api.get("/auth/users");
  return response.data;
};
