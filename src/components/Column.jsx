import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import Task from './Task';
import { Plus, ClipboardList, RotateCcw, CheckCircle, Pin } from 'lucide-react';

export default function Column({ column, tasks, boardId }) {
  const { setNodeRef } = useDroppable({
    id: column.id,
  });

  const getColumnColor = (columnId) => {
    switch (columnId) {
      case 'todo':
        return 'bg-blue-50 border-blue-200';
      case 'in-progress':
        return 'bg-yellow-50 border-yellow-200';
      case 'done':
        return 'bg-green-50 border-green-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getColumnIcon = (columnId) => {
    switch (columnId) {
      case 'todo':
        return <ClipboardList className="h-6 w-6 text-blue-600" />;
      case 'in-progress':
        return <RotateCcw className="h-6 w-6 text-yellow-600" />;
      case 'done':
        return <CheckCircle className="h-6 w-6 text-green-600" />;
      default:
        return <Pin className="h-6 w-6 text-gray-600" />;
    }
  };

  return (
    <div className="flex flex-col">
      <div className={`p-4 rounded-t-lg border ${getColumnColor(column.id)}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getColumnIcon(column.id)}
            <h3 className="font-semibold text-gray-900">{column.name}</h3>
          </div>
          <span className="bg-white px-2 py-1 rounded-full text-sm font-medium text-gray-600">
            {tasks.length}
          </span>
        </div>
      </div>
      
      <div
        ref={setNodeRef}
        className={`flex-1 p-4 border-l border-r border-b rounded-b-lg ${getColumnColor(column.id)} min-h-[400px]`}
      >
        <SortableContext items={tasks.map(task => task.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {tasks.map((task) => (
              <Task key={task.id} task={task} />
            ))}
            {tasks.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Plus className="mx-auto h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm">No tasks yet</p>
              </div>
            )}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}
