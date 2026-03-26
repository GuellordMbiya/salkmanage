// hooks/useTasks.ts
import { api } from '@/lib/api';
import { useState, useEffect, useCallback } from 'react';
import { taskService } from '@/services/taskService';
import { Task, TaskFilters, TaskStats, TaskCreateData, TaskUpdateData } from '@/types/task';
import { useAuth } from '@/hooks/useAuth';

export const useTasks = (initialFilters?: TaskFilters) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TaskFilters>(initialFilters || {});
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
   const { user: currentUser } = useAuth();

  // Récupérer les infos utilisateur
  useEffect(() => {
    // const userStr = localStorage.getItem('user');
    console.log(currentUser)
    if (currentUser) {
      try {
        // const user = JSON.parse(userStr);
        setUserRole(currentUser.role);
        setUserId(currentUser.id);
      } catch (error) {
        console.error('Erreur lors de la récupération de l\'utilisateur', error);
      }
    }
  }, []);

  const isSupervisor = userRole === 'SUPERVISOR' || userRole === 'TEAM_LEAD' || userRole === 'ADMIN';

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Le backend filtre automatiquement selon le rôle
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
      // Le backend filtre automatiquement selon le rôle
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

  // Pour les superviseurs : récupérer les tâches d'un agent spécifique
  const getTasksByAgent = useCallback(async (agentId: number, agentFilters?: TaskFilters) => {
    if (!isSupervisor) {
      console.warn('Seuls les superviseurs peuvent voir les tâches des autres agents');
      return [];
    }
    
    setLoading(true);
    try {
      const data = await taskService.getTasks({ 
        ...agentFilters, 
        assigned_to: agentId 
      });
      return data;
    } catch (err) {
      setError('Erreur lors du chargement des tâches de l\'agent');
      console.error(err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [isSupervisor]);

  // Pour les superviseurs : récupérer les statistiques d'un agent spécifique
  const getStatsByAgent = useCallback(async (agentId: number) => {
    if (!isSupervisor) {
      console.warn('Seuls les superviseurs peuvent voir les stats des autres agents');
      return null;
    }
    
    try {
      // Note: Si votre endpoint stats ne supporte pas le filtre assigned_to,
      // vous devrez peut-être créer un endpoint dédié côté backend
      const response = await api.get(`/tasks/tasks/stats/?assigned_to=${agentId}`);
      return response.data;
    } catch (err) {
      console.error('Erreur lors du chargement des stats de l\'agent', err);
      return null;
    }
  }, [isSupervisor]);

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

  return {
    // États
    tasks,
    loading,
    error,
    filters,
    stats,
    userRole,
    userId,
    isSupervisor,
    
    // Actions sur les filtres
    setFilters,
    
    // Actions CRUD de base
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    
    // Actions spécifiques
    acknowledgeTask,
    updateProgress,
    
    // Actions superviseur
    getTasksByAgent,
    getStatsByAgent,
  };
};

// Hook simplifié pour l'agent connecté
export const useMyTasks = () => {
  const {
    tasks,
    loading,
    error,
    stats,
    filters,
    setFilters,
    fetchTasks,
    updateProgress,
    acknowledgeTask,
    userRole,
    userId,
    isSupervisor,
  } = useTasks();

  return {
    tasks,
    loading,
    error,
    stats,
    filters,
    setFilters,
    refresh: fetchTasks,
    updateProgress,
    acknowledgeTask,
    userRole,
    userId,
    isSupervisor,
  };
};