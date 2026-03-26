import React, { useState } from 'react';
import { TaskComment as CommentType } from '@/types/task';
import { formatRelativeTime } from '@/lib/helpers';
import { UserCircleIcon, PaperClipIcon } from '@heroicons/react/24/outline';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface TaskCommentProps {
  comment: CommentType;
  onReply?: (content: string) => void;
}

export const TaskComment: React.FC<TaskCommentProps> = ({ comment, onReply }) => {
  const [showReply, setShowReply] = useState(false);
  const [replyContent, setReplyContent] = useState('');

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (replyContent.trim() && onReply) {
      onReply(replyContent);
      setReplyContent('');
      setShowReply(false);
    }
  };

  return (
    <Card className="bg-gray-50 dark:bg-gray-800/50 border-none">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <UserCircleIcon className="w-10 h-10 text-gray-400 dark:text-gray-500 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center flex-wrap gap-2">
                <span className="font-medium text-gray-900 dark:text-white">
                  {comment.author.first_name} {comment.author.last_name}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {formatRelativeTime(comment.created_at)}
                </span>
              </div>
            </div>
            
            <p className="mt-1 text-gray-700 dark:text-gray-300 break-words">
              {comment.content}
            </p>
            
            {comment.attachments && comment.attachments.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {comment.attachments.map((attachment, index) => (
                  <a
                    key={index}
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-md"
                  >
                    <PaperClipIcon className="w-4 h-4 mr-1" />
                    {attachment.name}
                  </a>
                ))}
              </div>
            )}

            {onReply && (
              <div className="mt-3">
                {showReply ? (
                  <form onSubmit={handleSubmitReply} className="space-y-3">
                    <Textarea
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Écrire une réponse..."
                      className="w-full text-sm"
                      rows={2}
                    />
                    <div className="flex space-x-2">
                      <Button 
                        type="submit" 
                        size="sm"
                        disabled={!replyContent.trim()}
                      >
                        Répondre
                      </Button>
                      <Button 
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowReply(false)}
                      >
                        Annuler
                      </Button>
                    </div>
                  </form>
                ) : (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => setShowReply(true)}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 px-0"
                  >
                    Répondre
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};