'use client'
import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import { useRouter, useParams } from 'next/navigation'
import { taskService } from '@/services/taskService';
import { Task, TaskComment as CommentType } from '@/types/task';
import { Button } from '@/components/ui/Button_';
import { Badge } from '@/components/ui/Badge_';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { TaskComment } from '@/components/tasks/TaskComment';
import { PRIORITY_LABELS, STATUS_LABELS } from '@/lib/constants';
import { formatDate, calculateProgressColor } from '@/lib/helpers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeftIcon,
  UserIcon,
  CalendarIcon,
  ClockIcon,
  ChatBubbleLeftIcon,
  CheckCircleIcon,
  BuildingOfficeIcon,
} from '@heroicons/react/24/outline';

const TaskDetailPage: NextPage = () => {
  const router = useRouter();
  const { id } = useParams();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [progress, setProgress] = useState<number>(0);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (id) {
      fetchTask();
    }
  }, [id]);

  const fetchTask = async () => {
    setLoading(true);
    try {
      const data = await taskService.getTaskById(Number(id));
      setTask(data);
      setProgress(data.progress);
    } catch (error) {
      console.error('Erreur lors du chargement de la tâche', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcknowledge = async () => {
    try {
      await taskService.acknowledgeTask(Number(id));
      await fetchTask();
    } catch (error) {
      console.error('Erreur lors de l\'accusé de réception', error);
    }
  };

  const handleProgressUpdate = async () => {
    setUpdating(true);
    try {
      const updatedTask = await taskService.updateProgress(Number(id), progress);
      setTask(updatedTask);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la progression', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      await taskService.addComment(Number(id), comment);
      setComment('');
      await fetchTask();
    } catch (error) {
      console.error('Erreur lors de l\'ajout du commentaire', error);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
          <Card>
            <CardHeader>
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-4/6"></div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-gray-500 dark:text-gray-400">
              Tâche non trouvée
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progressColor = calculateProgressColor(task.progress);

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <Button
        variant="outline"
        onClick={() => router.back()}
        className="cursor-pointer flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
      >
        <ArrowLeftIcon className="w-5 h-5 mr-2" />
        Retour
      </Button>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-start flex-wrap gap-4">
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
              {task.title}
            </CardTitle>
            <div className="flex space-x-2">
              <Badge variant={task.priority_color as any}>
                {PRIORITY_LABELS[task.priority]}
              </Badge>
              <Badge variant={task.status === 'DONE' ? 'success' : 'default'}>
                {STATUS_LABELS[task.status]}
              </Badge>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <p className="text-gray-700 dark:text-gray-300">{task.description}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start text-gray-600 dark:text-gray-400">
                <UserIcon className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-medium text-gray-900 dark:text-white">Assigné à:</span>{' '}
                  {task.assigned_to ? (
                    <span className="text-gray-700 dark:text-gray-300">
                      {task.assigned_to.first_name} {task.assigned_to.last_name}
                    </span>
                  ) : (
                    <span className="text-gray-500 dark:text-gray-500 italic">Non assigné</span>
                  )}
                </div>
              </div>

              <div className="flex items-start text-gray-600 dark:text-gray-400">
                <UserIcon className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-medium text-gray-900 dark:text-white">Créé par:</span>{' '}
                  <span className="text-gray-700 dark:text-gray-300">
                    {task.created_by.first_name} {task.created_by.last_name}
                  </span>
                </div>
              </div>

              {task.department && (
                <div className="flex items-start text-gray-600 dark:text-gray-400">
                  <BuildingOfficeIcon className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">Département:</span>{' '}
                    <span className="text-gray-700 dark:text-gray-300">{task.department.name}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-start text-gray-600 dark:text-gray-400">
                <CalendarIcon className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-medium text-gray-900 dark:text-white">Début:</span>{' '}
                  <span className="text-gray-700 dark:text-gray-300">{formatDate(task.start_date)}</span>
                </div>
              </div>

              <div className="flex items-start text-gray-600 dark:text-gray-400">
                <CalendarIcon className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-medium text-gray-900 dark:text-white">Échéance:</span>{' '}
                  <span className="text-gray-700 dark:text-gray-300">{formatDate(task.due_date)}</span>
                  {task.is_overdue && (
                    <Badge variant="danger" className="ml-2">
                      En retard
                    </Badge>
                  )}
                </div>
              </div>

              {task.completion_date && (
                <div className="flex items-start text-gray-600 dark:text-gray-400">
                  <CheckCircleIcon className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">Terminé le:</span>{' '}
                    <span className="text-gray-700 dark:text-gray-300">{formatDate(task.completion_date)}</span>
                  </div>
                </div>
              )}

              {task.estimated_hours && (
                <div className="flex items-start text-gray-600 dark:text-gray-400">
                  <ClockIcon className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">Heures estimées:</span>{' '}
                    <span className="text-gray-700 dark:text-gray-300">{task.estimated_hours}h</span>
                  </div>
                </div>
              )}

              {task.actual_hours && (
                <div className="flex items-start text-gray-600 dark:text-gray-400">
                  <ClockIcon className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">Heures réelles:</span>{' '}
                    <span className="text-gray-700 dark:text-gray-300">{task.actual_hours}h</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Progression
            </h3>
            <ProgressBar
              progress={task.progress}
              color={progressColor}
              height={10}
              showLabel
            />

            {task.status !== 'DONE' && (
              <div className="mt-4 flex items-center space-x-4">
                <Input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(e) => setProgress(parseInt(e.target.value))}
                  className="flex-1"
                />
                <span className="text-lg font-semibold text-gray-900 dark:text-white min-w-[4rem] text-center">
                  {progress}%
                </span>
                <Button
                  onClick={handleProgressUpdate}
                  loading={updating}
                  size="sm"
                >
                  Mettre à jour
                </Button>
              </div>
            )}
          </div>

          {task.status === 'TODO' && (
            <>
              <Separator />
              <div>
                <Button onClick={handleAcknowledge} variant="success">
                  Accuser réception
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <ChatBubbleLeftIcon className="w-6 h-6 mr-2" />
            Commentaires
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleAddComment} className="mb-6">
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ajouter un commentaire..."
              className="w-full"
              rows={3}
            />
            <div className="mt-2 flex justify-end">
              <Button type="submit" variant="primary" size="sm">
                Commenter
              </Button>
            </div>
          </form>

          <div className="space-y-4">
            {task.comments?.map((comment) => (
              <TaskComment key={comment.id} comment={comment} />
            ))}
            {(!task.comments || task.comments.length === 0) && (
              <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                Aucun commentaire pour le moment
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
export default TaskDetailPage;