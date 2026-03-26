// lib/api.ts - Service des tâches
import { api } from '@/lib/api';
import { Task, TaskCreateData, TaskUpdateData, TaskFilters, TaskStats, TaskComment } from '@/types/task';


export const taskService = {
  /**
   * Récupérer toutes les tâches (pour superviseurs) ou mes tâches (pour agents)
   * GET /api/tasks/
   */
  async getTasks(filters?: TaskFilters): Promise<Task[]> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
  
    const response = await api.get(`/tasks/tasks/?${params.toString()}`);
    console.log(response)
    
    // Gestion de la pagination
    if (response.data && typeof response.data === 'object' && 'results' in response.data) {
      return response.data.results;
    }
    return response.data;
  },

  /**
   * Récupérer les tâches de l'utilisateur connecté (déjà filtré par le backend)
   * GET /api/tasks/ - avec filtre automatique dans le queryset
   */
  async getMyTasks(filters?: Omit<TaskFilters, 'assigned_to'>): Promise<Task[]> {
    // Pas besoin d'ajouter assigned_to, le backend filtre déjà par l'utilisateur connecté
    return this.getTasks(filters);
  },

  /**
   * Récupérer les statistiques personnelles de l'utilisateur connecté
   * GET /api/tasks/stats/ - déjà filtré par le queryset
   */
  async getMyStats(): Promise<TaskStats> {
    const response = await api.get('/tasks/tasks/stats/');
    return response.data;
  },

  /**
   * Récupérer les tâches en retard de l'utilisateur connecté
   * GET /api/tasks/overdue/ - déjà filtré par le queryset
   */
  async getMyOverdueTasks(): Promise<Task[]> {
    const response = await api.get('/tasks/tasks/overdue/');
    return response.data;
  },

  // ... autres méthodes existantes
   /**
   * Récupérer les tâches assignées à un agent spécifique
   * GET /api/tasks/?assigned_to={agentId}
   */
  async getTasksByAgent(agentId: number, filters?: Omit<TaskFilters, 'assigned_to'>): Promise<Task[]> {
    const params = new URLSearchParams();
    
    // Ajouter le filtre assigned_to
    params.append('assigned_to', agentId.toString());
    
    // Ajouter les autres filtres
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    
    const response = await api.get(`/tasks/tasks/?${params.toString()}`);
    console.log(response.data)
    
    // Gestion de la pagination
    if (response.data && typeof response.data === 'object' && 'results' in response.data) {
      return response.data.results;
    }
    return response.data;
  },

   /**
   * Créer une nouvelle tâche
   * POST /api/tasks/
   */
  async createTask(taskData: TaskCreateData): Promise<Task> {
    const response = await api.post('/tasks/tasks/', taskData);
    return response.data;
  },

  /**
   * Mettre à jour complètement une tâche
   * PUT /api/tasks/{id}/
   */
  async updateTask(id: number, taskData: TaskUpdateData): Promise<Task> {
    const response = await api.put(`/tasks/tasks/${id}/`, taskData);
    return response.data;
  },

  /**
   * Mettre à jour partiellement une tâche
   * PATCH /api/tasks/{id}/
   */
  async patchTask(id: number, taskData: Partial<TaskUpdateData>): Promise<Task> {
    const response = await api.patch(`/tasks/tasks/${id}/`, taskData);
    return response.data;
  },

  /**
   * Supprimer une tâche
   * DELETE /api/tasks/{id}/
   */
  async deleteTask(id: number): Promise<void> {
    await api.delete(`/tasks/tasks/${id}/`);
  },

  /**
   * Accuser réception d'une tâche
   * POST /api/tasks/{id}/acknowledge/
   */
  async acknowledgeTask(id: number): Promise<{ status: string }> {
    const response = await api.post(`/tasks/tasks/${id}/acknowledge/`);
    return response.data;
  },

  /**
   * Mettre à jour la progression
   * POST /api/tasks/{id}/update_progress/
   */
  async updateProgress(id: number, progress: number): Promise<Task> {
    const response = await api.post(`/tasks/tasks/${id}/update_progress/`, { progress });
    return response.data;
  },

  /**
   * Ajouter un commentaire à une tâche
   * POST /api/tasks/{id}/add_comment/
   */
  async addComment(id: number, content: string, attachments?: File[]): Promise<TaskComment> {
    const formData = new FormData();
    formData.append('content', content);
    if (attachments) {
      attachments.forEach((file) => {
        formData.append('attachments', file);
      });
    }
    const response = await api.post(`/tasks/tasks/${id}/add_comment/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  /**
   * Récupérer les tâches en retard
   * GET /api/tasks/overdue/
   */
  async getOverdueTasks(): Promise<Task[]> {
    const response = await api.get('/tasks/tasks/overdue/');
    return response.data;
  },

  /**
   * Récupérer les statistiques
   * GET /api/tasks/stats/
   */
  async getStats(): Promise<TaskStats> {
    const response = await api.get('/tasks/tasks/stats/');
    return response.data;
  },
/**
   * Récupérer les tâches en cours d'un agent
   * GET /api/tasks/?assigned_to={agentId}&status=IN_PROGRESS
   */
  async getAgentInProgressTasks(agentId: number): Promise<Task[]> {
    return this.getTasksByAgent(agentId, { status: 'IN_PROGRESS' });
  },

  /**
   * Récupérer les tâches terminées d'un agent
   * GET /api/tasks/?assigned_to={agentId}&status=DONE
   */
  async getAgentCompletedTasks(agentId: number): Promise<Task[]> {
    return this.getTasksByAgent(agentId, { status: 'DONE' });
  },

  /**
   * Récupérer les tâches en attente d'un agent
   * GET /api/tasks/?assigned_to={agentId}&status=ON_HOLD
   */
  async getAgentOnHoldTasks(agentId: number): Promise<Task[]> {
    return this.getTasksByAgent(agentId, { status: 'ON_HOLD' });
  },

  /**
   * Récupérer les tâches à faire d'un agent
   * GET /api/tasks/?assigned_to={agentId}&status=TODO
   */
  async getAgentTodoTasks(agentId: number): Promise<Task[]> {
    return this.getTasksByAgent(agentId, { status: 'TODO' });
  },

  /**
   * Récupérer les statistiques des tâches d'un agent
   * GET /api/tasks/stats/?assigned_to={agentId}
   */
  async getAgentStats(agentId: number): Promise<TaskStats> {
    const response = await api.get(`/tasks/tasks/stats/?assigned_to=${agentId}`);
    return response.data;
  },

  /**
   * Récupérer les tâches en retard d'un agent
   * GET /api/tasks/overdue/?assigned_to={agentId}
   */
  async getAgentOverdueTasks(agentId: number): Promise<Task[]> {
    const response = await api.get(`/tasks/tasks/overdue/?assigned_to=${agentId}`);
    return response.data;
  },

  /**
   * Récupérer une tâche par ID
   * GET /api/tasks/{id}/
   */
  async getTaskById(id: number): Promise<Task> {
    const response = await api.get(`/tasks/tasks/${id}/`);
    return response.data;
  },

  /**
   * Suggérer des agents pour une tâche
   * GET /api/tasks/assign_suggest/
   */
  async suggestAgents(params: {
    department?: number;
    skills?: string[];
    estimated_hours?: number;
    due_date?: string;
  }): Promise<any[]> {
    const response = await api.get('/tasks/tasks/assign_suggest/', { params });
    return response.data;
  },
}