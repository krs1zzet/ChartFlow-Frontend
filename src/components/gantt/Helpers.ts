// src/components/gantt/helpers.ts
import { Task } from "@rsagiev/gantt-task-react-19";


export const initTasks = (): Task[] => {
  const d = new Date();

  const tasks: Task[] = [
    {
      start: new Date(d.getFullYear(), d.getMonth(), 1),
      end: new Date(d.getFullYear(), d.getMonth(), 15),
      name: "Some Project",
      id: "ProjectSample",
      progress: 25,
      type: "project",
      hideChildren: false,
    },
    {
      start: new Date(d.getFullYear(), d.getMonth(), 1),
      end: new Date(d.getFullYear(), d.getMonth(), 17, 12, 28),
      name: "Idea",
      id: "Task-0",
      progress: 20, // 0..100 aralığında olmalı 
      type: "task",
      project: "ProjectSample",
    },
    {
      start: new Date(d.getFullYear(), d.getMonth(), 2),
      end: new Date(d.getFullYear(), d.getMonth(), 4),
      name: "Research",
      id: "Task-1",
      progress: 25,
      dependencies: ["Task-0"],
      type: "task",
      project: "ProjectSample",
    },
    {
      start: new Date(d.getFullYear(), d.getMonth(), 4),
      end: new Date(d.getFullYear(), d.getMonth(), 8),
      name: "Discussion with team",
      id: "Task-2",
      progress: 10,
      dependencies: ["Task-0","Task-1"],
      type: "task",
      project: "ProjectSample",
    },
    {
      start: new Date(d.getFullYear(), d.getMonth(), 8),
      end: new Date(d.getFullYear(), d.getMonth(), 9),
      name: "Developing",
      id: "Task-3",
      progress: 2,
      dependencies: ["Task-2"],
      type: "task",
      project: "ProjectSample",
    },
    {
      start: new Date(d.getFullYear(), d.getMonth(), 8),
      end: new Date(d.getFullYear(), d.getMonth(), 10),
      name: "Review",
      id: "Task-4",
      type: "task",
      progress: 70,
      dependencies: ["Task-2"],
      project: "ProjectSample",
    },
    {
      start: new Date(d.getFullYear(), d.getMonth(), 15),
      end: new Date(d.getFullYear(), d.getMonth(), 15),
      name: "Release",
      id: "Task-6",
      progress: Math.min(100, d.getMonth()), // 0..11 -> güvenli
      type: "milestone",
      dependencies: ["Task-4"],
      project: "ProjectSample",
    },
    {
      start: new Date(d.getFullYear(), d.getMonth(), 1),
      end: new Date(d.getFullYear(), d.getMonth(), 15),
      name: "Some Project",
      id: "ProjectSample2",
      progress: 25,
      type: "project",
      hideChildren: false,
    },
    {
      start: new Date(d.getFullYear(), d.getMonth(), 15),
      end: new Date(d.getFullYear(), d.getMonth(), 15),
      name: "Release2",
      id: "Task-9",
      progress: Math.min(100, d.getMonth()), // 0..11 -> güvenli
      type: "task",
      dependencies: ["Task-4"],
      project: "ProjectSample2",
    },{
      start: new Date(d.getFullYear(), d.getMonth(), 15),
      end: new Date(d.getFullYear(), d.getMonth(), 15),
      name: "Release3",
      id: "Task-10",
      progress: Math.min(100, d.getMonth()), // 0..11 -> güvenli
      type: "task",
      dependencies: ["Task-9"],
      project: "ProjectSample2",
    },
    {
      start: new Date(d.getFullYear(), d.getMonth(), 18),
      end: new Date(d.getFullYear(), d.getMonth(), 19),
      name: "Party Time",
      id: "Task-9",
      progress: 0,
      isDisabled: false,
      type: "task",
    },
  ];

  return tasks;
};

export const getStartEndDateForProject = (tasks: Task[], projectId: string) => {
  const projectTasks = tasks.filter((t) => t.project === projectId);
  if (projectTasks.length === 0) return [new Date(), new Date()] as const;

  let start = projectTasks[0].start;
  let end = projectTasks[0].end;

  for (const task of projectTasks) {
    if (start.getTime() > task.start.getTime()) start = task.start;
    if (end.getTime() < task.end.getTime()) end = task.end;
  }
  return [start, end] as const;
};
