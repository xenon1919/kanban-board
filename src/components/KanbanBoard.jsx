import { useState, useEffect } from "react";
import {
  doc,
  onSnapshot,
  updateDoc,
  arrayUnion,
  arrayRemove,
  collection,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import Column from "./Column";
import AddTask from "./AddTask";

export default function KanbanBoard({ board }) {
  const [boardData, setBoardData] = useState(board);
  const [tasks, setTasks] = useState([]);
  const { currentUser } = useAuth();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (!board?.id) return;

    const boardUnsubscribe = onSnapshot(doc(db, "boards", board.id), (doc) => {
      if (doc.exists()) {
        setBoardData({ id: doc.id, ...doc.data() });
      }
    });
    const tasksUnsubscribe = onSnapshot(
      collection(db, "boards", board.id, "tasks"),
      (querySnapshot) => {
        const tasksData = [];
        querySnapshot.forEach((doc) => {
          tasksData.push({ id: doc.id, ...doc.data() });
        });
        setTasks(tasksData);
      }
    );

    return () => {
      boardUnsubscribe();
      tasksUnsubscribe();
    };
  }, [board?.id]);

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (!over || active.data.current?.sortable?.containerId === over.id) {
      return;
    }

    const taskId = active.id;
    const newColumnId = over.id;
    const oldColumnId = active.data.current?.sortable?.containerId;

    if (oldColumnId === newColumnId) return;

    try {
      const taskRef = doc(db, "boards", board.id, "tasks", taskId);
      await updateDoc(taskRef, {
        columnId: newColumnId,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const getTasksForColumn = (columnId) => {
    return tasks.filter((task) => task.columnId === columnId);
  };

  if (!boardData) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        modifiers={[restrictToVerticalAxis]}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {boardData.columns?.map((column) => (
            <Column
              key={column.id}
              column={column}
              tasks={getTasksForColumn(column.id)}
              boardId={board.id}
            />
          ))}
        </div>
      </DndContext>

      <AddTask boardId={board.id} />
    </div>
  );
}
