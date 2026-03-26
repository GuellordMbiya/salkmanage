"use client"
import React, { useState, useEffect } from 'react';
import { TaskCreateData, TaskPriority, TaskStatus, User, Department } from '@/types/task';
import { PRIORITY_LABELS, STATUS_LABELS } from '@/lib/constants';
import { validateTaskDates } from '@/lib/helpers';
import { Button } from '@/components/ui/Button_';
import { userService, departmentService } from '@/lib/api';

interface TaskFormProps {
  initialData?: Partial<TaskCreateData>;
  onSubmit: (data: TaskCreateData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export const TaskForm: React.FC<TaskFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const [agents, setAgents] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(false);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  
  const [formData, setFormData] = useState<Partial<TaskCreateData>>({
    title: '',
    description: '',
    priority: 'MEDIUM',
    status: 'TODO',
    assigned_to: null,
    department: null,
    start_date: new Date().toISOString().slice(0, 16),
    due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    estimated_hours: null,
    progress: 0,
    ...initialData,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Charger la liste des agents et départements au montage du composant
  useEffect(() => {
    fetchAgents();
    fetchDepartments();
  }, []);

  const fetchAgents = async () => {
    setLoadingAgents(true);
    try {
      const users = await userService.getUsers({ 
        role: 'AGENT', 
        is_active: true 
      });
      setAgents(users);
    } catch (error) {
      console.error('Erreur lors du chargement des agents:', error);
    } finally {
      setLoadingAgents(false);
    }
  };

  const fetchDepartments = async () => {
    setLoadingDepartments(true);
    try {
      const depts = await departmentService.getAll();
      // Gestion de la pagination si présente
      const departmentsList = Array.isArray(depts) ? depts : depts.results || [];
      setDepartments(departmentsList);
    } catch (error) {
      console.error('Erreur lors du chargement des départements:', error);
    } finally {
      setLoadingDepartments(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    
    // Gestion spéciale pour les champs numériques (ID)
    if (name === 'assigned_to' || name === 'department') {
      setFormData((prev) => ({
        ...prev,
        [name]: value ? parseInt(value, 10) : null,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'number' ? (value ? parseFloat(value) : null) : value,
      }));
    }
    
    // Effacer l'erreur du champ modifié
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation des dates
    if (formData.start_date && formData.due_date) {
      const dateValidation = validateTaskDates(
        formData.start_date,
        formData.due_date,
        null
      );
      if (!dateValidation.valid) {
        setErrors(dateValidation.errors);
        return;
      }
    }

    // S'assurer que les valeurs sont correctement formatées pour l'envoi
    const submitData: TaskCreateData = {
      title: formData.title!,
      description: formData.description!,
      priority: formData.priority as TaskPriority,
      status: formData.status as TaskStatus,
      assigned_to: formData.assigned_to || null,
      department: formData.department || null,
      start_date: formData.start_date!,
      due_date: formData.due_date!,
      estimated_hours: formData.estimated_hours || null,
      progress: formData.progress || 0,
    };

    try {
      await onSubmit(submitData);
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
    }
  };
const [searchTerm, setSearchTerm] = useState('');

// Filtre des agents basé sur la recherche
const filteredAgents = agents.filter(agent => 
  agent.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  agent.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  agent.email.toLowerCase().includes(searchTerm.toLowerCase())
);
  return (
    <form onSubmit={handleSubmit} className="space-y-6 py-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

      
      {/* Titre */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Titre *
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title || ''}
          onChange={handleChange}
          required
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description || ''}
          onChange={handleChange}
          required
          rows={4}
          className="p-2 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      {/* Priorité et Statut */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
            Priorité *
          </label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            required
            className="p-2 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
            Statut *
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            required
            className="p-2 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Département et Assignation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Champ Département */}
        <div>
          <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">
            Département
          </label>
          <select
            id="department"
            name="department"
            value={formData.department || ''}
            onChange={handleChange}
            className="p-2 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            disabled={loadingDepartments}
          >
            <option value="">Sélectionner un département</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name} - {dept.location}
              </option>
            ))}
          </select>
          {loadingDepartments && (
            <p className="mt-1 text-sm text-gray-500">Chargement des départements...</p>
          )}
          {errors.department && (
            <p className="mt-1 text-sm text-red-600">{errors.department}</p>
          )}
        </div>

        {/* Champ Assigné à */}
        
        <div>
          <label htmlFor="assigned_to" className="block text-sm font-medium text-gray-700 mb-1">
            Assigné à
          </label>
          <input
            type="text"
            placeholder="Rechercher un agent..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="p-2 mb-2 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
          />
          <select
            id="assigned_to"
            name="assigned_to"
            value={formData.assigned_to || ''}
            onChange={handleChange}
            className="p-2 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            disabled={loadingAgents}
            size={5}
          >
            <option value="">Non assigné</option>
            {filteredAgents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.first_name} {agent.last_name} - {agent.email}
              </option>
            ))}
          </select>
          {filteredAgents.length === 0 && searchTerm && (
            <p className="mt-1 text-sm text-gray-500">Aucun agent trouvé</p>
          )}
        </div>
        {/* <div>
          <label htmlFor="assigned_to" className="block text-sm font-medium text-gray-700 mb-1">
            Assigné à
          </label>
          <select
            id="assigned_to"
            name="assigned_to"
            value={formData.assigned_to || ''}
            onChange={handleChange}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            disabled={loadingAgents}
          >
            <option value="">Non assigné</option>
            {agents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.first_name} {agent.last_name} {agent.email ? `(${agent.email})` : ''}
              </option>
            ))}
          </select>
          {loadingAgents && (
            <p className="mt-1 text-sm text-gray-500">Chargement des agents...</p>
          )}
          {errors.assigned_to && (
            <p className="mt-1 text-sm text-red-600">{errors.assigned_to}</p>
          )}
        </div> */}
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 mb-1">
            Date de début *
          </label>
          <input
            type="datetime-local"
            id="start_date"
            name="start_date"
            value={formData.start_date || ''}
            onChange={handleChange}
            required
            className="p-2 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        <div>
          <label htmlFor="due_date" className="block text-sm font-medium text-gray-700 mb-1">
            Date d'échéance *
          </label>
          <input
            type="datetime-local"
            id="due_date"
            name="due_date"
            value={formData.due_date || ''}
            onChange={handleChange}
            required
            className="p-2 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
          {errors.due_date && (
            <p className="mt-1 text-sm text-red-600">{errors.due_date}</p>
          )}
        </div>
      </div>

      {/* Heures estimées et Progression */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="estimated_hours" className="block text-sm font-medium text-gray-700 mb-1">
            Heures estimées
          </label>
          <input
            type="number"
            id="estimated_hours"
            name="estimated_hours"
            value={formData.estimated_hours || ''}
            onChange={handleChange}
            step="0.5"
            min="0"
            className="p-2 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        <div>
          <label htmlFor="progress" className="block text-sm font-medium text-gray-700 mb-1">
            Progression (%)
          </label>
          <input
            type="number"
            id="progress"
            name="progress"
            value={formData.progress || 0}
            onChange={handleChange}
            min="0"
            max="100"
            className="p-2 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
          {errors.progress && (
            <p className="mt-1 text-sm text-red-600">{errors.progress}</p>
          )}
        </div>
      </div>
     </div>
      {/* Boutons d'action */}
      <div className="flex justify-end space-x-3 mb-5">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={isLoading}
        >
          {initialData ? 'Mettre à jour' : 'Créer la tâche'}
        </Button>
      </div>
    </form>
  );
};