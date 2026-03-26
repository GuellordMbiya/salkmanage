// app/tasks/page.tsx
'use client'
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TaskList } from '@/components/tasks/TaskList';
import { TaskFilters } from '@/components/tasks/TaskFilters';
import { TaskStats } from '@/components/tasks/TaskStats';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/Modal';
import { TaskForm } from '@/components/tasks/TaskForm';
import { useTasks } from '@/hooks/useTasks';
import { Plus, Users, User } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { userService } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

const TasksPage = () => {
  // const router = useRouter();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [agents, setAgents] = useState<any[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('me');
  const [agentTasks, setAgentTasks] = useState<any[]>([]);
  const [loadingAgentTasks, setLoadingAgentTasks] = useState(false);
  const { user: currentUser } = useAuth();
  
  // Récupérer l'ID de l'utilisateur connecté depuis le hook useAuth
  const userId = currentUser?.id;

  const {
    tasks: myTasks,
    loading,
    stats,
    filters,
    setFilters,
    createTask,
    updateProgress,
    acknowledgeTask,
    userRole,
    isSupervisor,
    getTasksByAgent,
    fetchTasks,
  } = useTasks();

  // Charger la liste des agents pour les superviseurs
  useEffect(() => {
    if (isSupervisor) {
      loadAgents();
    }
  }, [isSupervisor]);

  // Charger les tâches de l'agent sélectionné
  useEffect(() => {
    if (isSupervisor && selectedAgentId && selectedAgentId !== 'me') {
      loadAgentTasks(parseInt(selectedAgentId));
    }
  }, [isSupervisor, selectedAgentId]);

  const loadAgents = async () => {
    try {
      const users = await userService.getUsers({ role: 'AGENT', is_active: true });
      setAgents(users);
    } catch (error) {
      console.error('Erreur lors du chargement des agents', error);
    }
  };

  const loadAgentTasks = async (agentId: number) => {
    setLoadingAgentTasks(true);
    try {
      const tasks = await getTasksByAgent(agentId);
      setAgentTasks(tasks);
    } catch (error) {
      console.error('Erreur lors du chargement des tâches de l\'agent', error);
    } finally {
      setLoadingAgentTasks(false);
    }
  };

  const handleCreateTask = async (data: any) => {
    await createTask(data);
    setIsCreateModalOpen(false);
    
    // Rafraîchir la vue appropriée
    if (selectedAgentId === 'me') {
      await fetchTasks();
    } else if (selectedAgentId && selectedAgentId !== 'me') {
      await loadAgentTasks(parseInt(selectedAgentId));
    }
  };

  const handleProgressUpdate = async (id: number, progress: number) => {
    await updateProgress(id, progress);
    
    // Rafraîchir la vue appropriée
    if (selectedAgentId === 'me') {
      await fetchTasks();
    } else if (selectedAgentId && selectedAgentId !== 'me') {
      await loadAgentTasks(parseInt(selectedAgentId));
    }
  };

  const handleAcknowledge = async (id: number) => {
    await acknowledgeTask(id);
    await fetchTasks();
  };

  // Déterminer quelles tâches afficher
  const displayedTasks = selectedAgentId === 'me' ? myTasks : agentTasks;
  const isLoading = selectedAgentId === 'me' ? loading : loadingAgentTasks;

  return (
    <div className="min-h-screen dark:bg-gray-900 transition-colors duration-200">
      <div className="container mx-auto px-4 py-8">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              {isSupervisor ? 'Gestion des tâches' : 'Mes tâches'}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {isSupervisor 
                ? selectedAgentId === 'me'
                  ? 'Consultez vos tâches personnelles'
                  : 'Consultez les tâches des agents'
                : 'Consultez et mettez à jour vos tâches assignées'}
            </p>
          </div>
          
          {/* Bouton de création */}
          <Button
            className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-500 dark:hover:bg-blue-600"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <Plus className="w-5 h-5 mr-2" />
            Nouvelle tâche
          </Button>
        </div>

        {/* Sélecteur d'agent pour les superviseurs */}
        {isSupervisor && (
          <div className="mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Voir les tâches de :
              </label>
              <Select
                value={selectedAgentId}
                onValueChange={setSelectedAgentId}
              >
                <SelectTrigger className="w-full md:w-80">
                  <SelectValue placeholder="Sélectionner un agent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="me">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span>Mes tâches</span>
                    </div>
                  </SelectItem>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id.toString()}>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span>{agent.first_name} {agent.last_name}</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                          ({agent.email})
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Statistiques */}
        <TaskStats 
          stats={stats} 
          loading={isLoading} 
          view={selectedAgentId === 'me' ? 'mine' : 'agent'}
        />
        
        {/* Filtres */}
        {selectedAgentId === 'me' && (
          <TaskFilters
            filters={filters}
            onFilterChange={setFilters}
          />
        )}

        {/* Liste des tâches */}
        <TaskList
          tasks={displayedTasks}
          loading={isLoading}
          onProgressUpdate={handleProgressUpdate}
          onAcknowledge={handleAcknowledge}
          view={selectedAgentId === 'me' ? 'mine' : 'agent'}
          userId={userId}
          emptyMessage={
            selectedAgentId === 'me'
              ? "Vous n'avez aucune tâche assignée pour le moment."
              : "Cet agent n'a aucune tâche assignée."
          }
        />

        {/* Modal de création */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Créer une nouvelle tâche"
          size="md"
        >
          <TaskForm
            onSubmit={handleCreateTask}
            onCancel={() => setIsCreateModalOpen(false)}
            isLoading={loading}
            initialData={selectedAgentId !== 'me' ? {
              assigned_to: parseInt(selectedAgentId)
            } : undefined}
          />
        </Modal>
      </div>
    </div>
  );
};

export default TasksPage;