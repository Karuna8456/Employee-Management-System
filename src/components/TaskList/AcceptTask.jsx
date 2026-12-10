
import React, { useState } from 'react';
import { updateTask } from '../../Utils/api';

const AcceptTask = ({ data, onTaskUpdated }) => {
  const [updating, setUpdating] = useState(false);

  const handleStatusUpdate = async (status) => {
    try {
      setUpdating(true);

      await updateTask(data._id, { status });

      alert(
        status === 'completed'
          ? 'Task completed successfully!'
          : 'Task marked as failed.'
      );

      await onTaskUpdated?.();
    } catch (error) {
      alert(error.message || 'Unable to update task status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="flex-shrink-0 h-full w-[300px] p-5 bg-red-400 rounded-xl">
      <div className="flex justify-between items-center">
        <h3 className="bg-red-600 text-sm px-3 py-1 rounded">
          {data.category || 'General'}
        </h3>

        <h4 className="text-sm">
          {data.taskDate
            ? new Date(data.taskDate).toLocaleDateString()
            : 'No due date'}
        </h4>
      </div>

      <h2 className="mt-5 text-2xl font-semibold">
        {data.taskTitle}
      </h2>

      <p className="text-sm mt-2">
        {data.taskDescription}
      </p>

      <div className="flex justify-between mt-6 gap-2">
        <button
          onClick={() => handleStatusUpdate('completed')}
          disabled={updating}
          className="bg-green-600 text-white rounded font-medium py-2 px-2 text-xs disabled:opacity-50"
        >
          {updating ? 'Updating...' : 'Mark as Completed'}
        </button>

        <button
          onClick={() => handleStatusUpdate('failed')}
          disabled={updating}
          className="bg-red-700 text-white rounded font-medium py-2 px-2 text-xs disabled:opacity-50"
        >
          {updating ? 'Updating...' : 'Mark as Failed'}
        </button>
      </div>
    </div>
  );
};

export default AcceptTask;
