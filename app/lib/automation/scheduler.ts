// Automation scheduler module for compatibility
export interface ScheduledTask {
  id: string;
  name: string;
  type: string;
  schedule: string;
  enabled: boolean;
  lastRun?: Date;
  nextRun?: Date;
}

export interface SchedulerConfig {
  enabled: boolean;
  timezone: string;
  maxConcurrentTasks: number;
}

interface ScheduleDefinition {
  frequency: string;
  time: string;
  enabled: boolean;
  nextRun: string;
}

const tasks: ScheduledTask[] = [];
const schedules = new Map<string, ScheduleDefinition>([
  ['bi-weekly-review', {
    frequency: 'weekly',
    time: 'Monday 09:00 UTC',
    enabled: true,
    nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  }],
  ['bi-weekly-digest', {
    frequency: 'weekly',
    time: 'Thursday 14:00 UTC',
    enabled: true,
    nextRun: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString()
  }]
]);

function getSchedulerStatus() {
  const nextRuns = Object.fromEntries(
    Array.from(schedules.entries()).map(([id, schedule]) => [id, schedule.nextRun])
  );

  return {
    running: false,
    isRunning: false,
    activeSchedules: Array.from(schedules.values()).filter(schedule => schedule.enabled).length,
    nextRuns
  };
}

const schedulerMethods = {
  // Get all scheduled tasks
  getTasks: async (): Promise<ScheduledTask[]> => {
    return tasks;
  },

  // Add a new scheduled task
  addTask: async (task: Omit<ScheduledTask, 'id'>): Promise<ScheduledTask> => {
    const newTask: ScheduledTask = {
      id: Math.random().toString(36),
      ...task
    };
    tasks.push(newTask);
    return newTask;
  },

  // Update a task
  updateTask: async (id: string, updates: Partial<ScheduledTask>): Promise<ScheduledTask | null> => {
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return null;
    
    tasks[taskIndex] = { ...tasks[taskIndex], ...updates };
    return tasks[taskIndex];
  },

  // Delete a task
  deleteTask: async (id: string): Promise<boolean> => {
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return false;
    
    tasks.splice(taskIndex, 1);
    return true;
  },

  // Start scheduler
  start: async (): Promise<void> => {
    console.log('Scheduler started');
  },

  // Stop scheduler
  stop: async (): Promise<void> => {
    console.log('Scheduler stopped');
  },

  // Get scheduler status
  getStatus: async (): Promise<{ running: boolean; uptime?: number }> => {
    return getSchedulerStatus();
  },

  // Get scheduler configuration
  getConfig: async (): Promise<SchedulerConfig> => {
    return {
      enabled: true,
      timezone: 'UTC',
      maxConcurrentTasks: 5
    };
  },

  // Update scheduler configuration
  updateConfig: async (config: Partial<SchedulerConfig>): Promise<SchedulerConfig> => {
    const currentConfig = await schedulerMethods.getConfig();
    return { ...currentConfig, ...config };
  }
};

// Export scheduler methods and Scheduler class for compatibility
export const scheduler = schedulerMethods;

export const Scheduler = {
  getInstance: () => ({
    start: schedulerMethods.start,
    stop: schedulerMethods.stop,
    getStatus: getSchedulerStatus,
    getSchedules: () => schedules,
    getTasks: schedulerMethods.getTasks,
    addTask: schedulerMethods.addTask,
    updateTask: schedulerMethods.updateTask,
    deleteTask: schedulerMethods.deleteTask
  }),
  start: schedulerMethods.start,
  stop: schedulerMethods.stop,
  getStatus: schedulerMethods.getStatus,
  getConfig: schedulerMethods.getConfig,
  updateConfig: schedulerMethods.updateConfig,
  getTasks: schedulerMethods.getTasks,
  addTask: schedulerMethods.addTask,
  updateTask: schedulerMethods.updateTask,
  deleteTask: schedulerMethods.deleteTask
};
