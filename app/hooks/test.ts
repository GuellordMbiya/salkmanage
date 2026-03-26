import { useState, useEffect, useCallback } from 'react';
import { taskService } from '@/services/taskService';
import { Task, TaskFilters, TaskStats, TaskCreateData, TaskUpdateData } from '@/types/task';

export const useTasks = (initialFilters?: TaskFilters) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TaskFilters>(initialFilters || {});
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [agentId, setAgentId] = useState<number | null>(null);

  // Récupérer l'ID de l'agent connecté au chargement
  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setAgentId(user.id);
      } catch (error) {
        console.error('Erreur lors de la récupération de l\'utilisateur', error);
      }
    }
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskService.getTasks(filters);
      setTasks(data);
    } catch (err) {
      setError('Erreur lors du chargement des tâches');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await taskService.getStats();
      setStats(data);
    } catch (err) {
      console.error('Erreur lors du chargement des statistiques', err);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, [fetchTasks, fetchStats]);

  const createTask = async (taskData: TaskCreateData) => {
    setLoading(true);
    try {
      const newTask = await taskService.createTask(taskData);
      setTasks((prev) => [newTask, ...prev]);
      await fetchStats();
      return newTask;
    } catch (err) {
      setError('Erreur lors de la création de la tâche');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateTask = async (id: number, taskData: TaskUpdateData) => {
    setLoading(true);
    try {
      const updatedTask = await taskService.updateTask(id, taskData);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task))
      );
      await fetchStats();
      return updatedTask;
    } catch (err) {
      setError('Erreur lors de la mise à jour de la tâche');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const patchTask = async (id: number, taskData: Partial<TaskUpdateData>) => {
    setLoading(true);
    try {
      const updatedTask = await taskService.patchTask(id, taskData);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task))
      );
      await fetchStats();
      return updatedTask;
    } catch (err) {
      setError('Erreur lors de la mise à jour partielle de la tâche');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id: number) => {
    setLoading(true);
    try {
      await taskService.deleteTask(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
      await fetchStats();
    } catch (err) {
      setError('Erreur lors de la suppression de la tâche');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const acknowledgeTask = async (id: number) => {
    try {
      await taskService.acknowledgeTask(id);
      await fetchTasks();
    } catch (err) {
      setError('Erreur lors de l\'accusé de réception');
      throw err;
    }
  };

  const updateProgress = async (id: number, progress: number) => {
    try {
      const updatedTask = await taskService.updateProgress(id, progress);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task))
      );
      return updatedTask;
    } catch (err) {
      setError('Erreur lors de la mise à jour de la progression');
      throw err;
    }
  };

  const addComment = async (id: number, content: string, attachments?: File[]) => {
    try {
      const comment = await taskService.addComment(id, content, attachments);
      // Mettre à jour la tâche pour inclure le nouveau commentaire
      await fetchTasks();
      return comment;
    } catch (err) {
      setError('Erreur lors de l\'ajout du commentaire');
      throw err;
    }
  };

  const getOverdueTasks = async () => {
    try {
      return await taskService.getOverdueTasks();
    } catch (err) {
      setError('Erreur lors de la récupération des tâches en retard');
      throw err;
    }
  };

  const suggestAgents = async (params: {
    department?: number;
    skills?: string[];
    estimated_hours?: number;
    due_date?: string;
  }) => {
    try {
      return await taskService.suggestAgents(params);
    } catch (err) {
      setError('Erreur lors de la suggestion d\'agents');
      throw err;
    }
  };

  return {
    // États
    tasks,
    loading,
    error,
    filters,
    stats,
    agentId,
    
    // Actions sur les filtres
    setFilters,
    
    // Actions CRUD de base
    fetchTasks,
    createTask,
    updateTask,
    patchTask,
    deleteTask,
    
    // Actions spécifiques aux tâches
    acknowledgeTask,
    updateProgress,
    addComment,
    getOverdueTasks,
    suggestAgents,
  };
};

// Hook pour les tâches d'un agent spécifique
export const useAgentTasks = (agentId?: number) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [filters, setFilters] = useState<TaskFilters>({});

  const fetchAgentTasks = useCallback(async (customFilters?: TaskFilters) => {
    if (!agentId) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await taskService.getTasksByAgent(agentId, customFilters || filters);
      setTasks(data);
    } catch (err) {
      setError('Erreur lors du chargement des tâches de l\'agent');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [agentId, filters]);

  const fetchAgentStats = useCallback(async () => {
    if (!agentId) return;
    
    try {
      const data = await taskService.getAgentStats(agentId);
      setStats(data);
    } catch (err) {
      console.error('Erreur lors du chargement des statistiques de l\'agent', err);
    }
  }, [agentId]);

  useEffect(() => {
    if (agentId) {
      fetchAgentTasks();
      fetchAgentStats();
    }
  }, [agentId, fetchAgentTasks, fetchAgentStats]);

  const getInProgressTasks = useCallback(async () => {
    if (!agentId) return [];
    return taskService.getAgentInProgressTasks(agentId);
  }, [agentId]);

  const getCompletedTasks = useCallback(async () => {
    if (!agentId) return [];
    return taskService.getAgentCompletedTasks(agentId);
  }, [agentId]);

  const getTodoTasks = useCallback(async () => {
    if (!agentId) return [];
    return taskService.getAgentTodoTasks(agentId);
  }, [agentId]);

  const getOnHoldTasks = useCallback(async () => {
    if (!agentId) return [];
    return taskService.getAgentOnHoldTasks(agentId);
  }, [agentId]);

  const getOverdueTasks = useCallback(async () => {
    if (!agentId) return [];
    return taskService.getAgentOverdueTasks(agentId);
  }, [agentId]);

  return {
    tasks,
    loading,
    error,
    stats,
    filters,
    setFilters,
    fetchAgentTasks,
    fetchAgentStats,
    getInProgressTasks,
    getCompletedTasks,
    getTodoTasks,
    getOnHoldTasks,
    getOverdueTasks,
  };
};

// Hook pour les tâches de l'agent connecté
export const useMyTasks = () => {
  const [userId, setUserId] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUserId(user.id);
      } catch (error) {
        console.error('Erreur lors de la récupération de l\'utilisateur', error);
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const agentTasks = useAgentTasks(userId);

  return {
    ...agentTasks,
    loading: agentTasks.loading || loading,
    isAuthenticated: !!userId,
  };
};

// Hook pour les statistiques globales
export const useTaskStats = () => {
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskService.getStats();
      setStats(data);
    } catch (err) {
      setError('Erreur lors du chargement des statistiques');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats,
  };
};