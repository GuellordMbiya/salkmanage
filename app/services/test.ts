// /**
//  * SERVICE DES TÂCHES
//  * Intégration complète avec votre TaskViewSet Django REST Framework
//  */
// export const taskService = {
//   /**
//    * Récupérer toutes les tâches avec filtres
//    * GET /api/tasks/
//    */
//   async getTasks(filters?: TaskFilters): Promise<Task[]> {
//     const params = new URLSearchParams();
//     if (filters) {
//       Object.entries(filters).forEach(([key, value]) => {
//         if (value !== undefined && value !== null) {
//           params.append(key, value.toString());
//         }
//       });
//     }
//     const response = await api.get(`/tasks/tasks/?${params.toString()}`);
//     console.log(response)
//     // Gestion de la pagination
//     if (response.data && typeof response.data === 'object' && 'results' in response.data) {
//       return response.data.results;
//     }
//     return response.data.results;
//   },

//   /**
//    * Récupérer les tâches assignées à un agent spécifique
//    * GET /api/tasks/?assigned_to={agentId}
//    */
//   async getTasksByAgent(agentId: number, filters?: Omit<TaskFilters, 'assigned_to'>): Promise<Task[]> {
//     const params = new URLSearchParams();
    
//     // Ajouter le filtre assigned_to
//     params.append('assigned_to', agentId.toString());
    
//     // Ajouter les autres filtres
//     if (filters) {
//       Object.entries(filters).forEach(([key, value]) => {
//         if (value !== undefined && value !== null) {
//           params.append(key, value.toString());
//         }
//       });
//     }
    
//     const response = await api.get(`/tasks/tasks/?${params.toString()}`);
//     console.log(response.data)
    
//     // Gestion de la pagination
//     if (response.data && typeof response.data === 'object' && 'results' in response.data) {
//       return response.data.results;
//     }
//     return response.data;
//   },

//   /**
//    * Récupérer les tâches de l'agent connecté
//    * GET /api/tasks/my-tasks/
//    * Note: Cette méthode nécessite une endpoint spécifique ou utilise le filtre avec l'ID de l'utilisateur connecté
//    */
//   async getMyTasks(filters?: Omit<TaskFilters, 'assigned_to'>): Promise<Task[]> {
//     // Récupérer l'utilisateur connecté depuis le localStorage ou le contexte d'authentification
//     const userStr = localStorage.getItem('user');
//     if (!userStr) {
//       throw new Error('Utilisateur non connecté');
//     }
    
//     try {
//       const user = JSON.parse(userStr);
//       if (!user.id) {
//         throw new Error('ID utilisateur non trouvé');
//       }
      
//       return await this.getTasksByAgent(user.id, filters);
//     } catch (error) {
//       console.error('Erreur lors de la récupération des tâches de l\'agent:', error);
//       throw error;
//     }
//   },

//   /**
//    * Récupérer les tâches en cours d'un agent
//    * GET /api/tasks/?assigned_to={agentId}&status=IN_PROGRESS
//    */
//   async getAgentInProgressTasks(agentId: number): Promise<Task[]> {
//     return this.getTasksByAgent(agentId, { status: 'IN_PROGRESS' });
//   },

//   /**
//    * Récupérer les tâches terminées d'un agent
//    * GET /api/tasks/?assigned_to={agentId}&status=DONE
//    */
//   async getAgentCompletedTasks(agentId: number): Promise<Task[]> {
//     return this.getTasksByAgent(agentId, { status: 'DONE' });
//   },

//   /**
//    * Récupérer les tâches en attente d'un agent
//    * GET /api/tasks/?assigned_to={agentId}&status=ON_HOLD
//    */
//   async getAgentOnHoldTasks(agentId: number): Promise<Task[]> {
//     return this.getTasksByAgent(agentId, { status: 'ON_HOLD' });
//   },

//   /**
//    * Récupérer les tâches à faire d'un agent
//    * GET /api/tasks/?assigned_to={agentId}&status=TODO
//    */
//   async getAgentTodoTasks(agentId: number): Promise<Task[]> {
//     return this.getTasksByAgent(agentId, { status: 'TODO' });
//   },

//   /**
//    * Récupérer les statistiques des tâches d'un agent
//    * GET /api/tasks/stats/?assigned_to={agentId}
//    */
//   async getAgentStats(agentId: number): Promise<TaskStats> {
//     const response = await api.get(`/tasks/tasks/stats/?assigned_to=${agentId}`);
//     return response.data;
//   },

//   /**
//    * Récupérer les tâches en retard d'un agent
//    * GET /api/tasks/overdue/?assigned_to={agentId}
//    */
//   async getAgentOverdueTasks(agentId: number): Promise<Task[]> {
//     const response = await api.get(`/tasks/tasks/overdue/?assigned_to=${agentId}`);
//     return response.data;
//   },

//   /**
//    * Récupérer une tâche par ID
//    * GET /api/tasks/{id}/
//    */
//   async getTaskById(id: number): Promise<Task> {
//     const response = await api.get(`/tasks/tasks/${id}/`);
//     return response.data;
//   },

 
// }
