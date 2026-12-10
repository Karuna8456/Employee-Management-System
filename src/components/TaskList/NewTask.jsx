
import React, { useState } from 'react';
import { updateTask } from '../../Utils/api';

const NewTask = ({ data, onTaskUpdated }) => {
  const [updating, setUpdating] = useState(false);

  const handleAcceptTask = async () => {
    try {
      setUpdating(true);

      await updateTask(data._id, {
        status: 'active',
      });

      alert('Task accepted successfully!');

      await onTaskUpdated?.();
    } catch (error) {
      alert(error.message || 'Unable to accept task.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="flex-shrink-0 h-full w-[300px] p-5 bg-green-400 rounded-xl">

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

      <div className="mt-6">
        <button
          onClick={handleAcceptTask}
          disabled={updating}
          className="bg-blue-600 text-white rounded font-medium py-2 px-3 text-xs disabled:opacity-50"
        >
          {updating ? 'Accepting...' : 'Accept Task'}
        </button>
      </div>

    </div>
  );
};

export default NewTask;
