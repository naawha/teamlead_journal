import {
  Developer,
  Project,
  WorkTask,
  Incident,
  Season,
  DeveloperForm,
  ProjectForm,
  WorkTaskForm,
  IncidentForm,
} from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

// Developers
export const fetchDevelopers = async (): Promise<Developer[]> => {
  const response = await fetch(`${API_BASE_URL}/developers`);
  if (!response.ok) throw new Error('Failed to fetch developers');
  return response.json();
};

export const createDeveloper = async (
  developer: DeveloperForm
): Promise<Developer> => {
  const response = await fetch(`${API_BASE_URL}/developers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(developer),
  });
  if (!response.ok) throw new Error('Failed to create developer');
  return response.json();
};

export const updateDeveloper = async (
  id: number,
  developer: DeveloperForm
): Promise<Developer> => {
  const response = await fetch(`${API_BASE_URL}/developers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(developer),
  });
  if (!response.ok) throw new Error('Failed to update developer');
  return response.json();
};

export const deleteDeveloper = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/developers/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete developer');
};

// Projects
export const fetchProjects = async (): Promise<Project[]> => {
  const response = await fetch(`${API_BASE_URL}/projects`);
  if (!response.ok) throw new Error('Failed to fetch projects');
  return response.json();
};

export const createProject = async (project: ProjectForm): Promise<Project> => {
  const response = await fetch(`${API_BASE_URL}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(project),
  });
  if (!response.ok) throw new Error('Failed to create project');
  return response.json();
};

export const updateProject = async (
  id: number,
  project: ProjectForm
): Promise<Project> => {
  const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(project),
  });
  if (!response.ok) throw new Error('Failed to update project');
  return response.json();
};

export const deleteProject = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete project');
};

// Work Tasks
export const fetchWorkTasks = async (
  seasonId?: string
): Promise<WorkTask[]> => {
  const url = seasonId
    ? `${API_BASE_URL}/work-tasks?season_id=${seasonId}`
    : `${API_BASE_URL}/work-tasks`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch work tasks');
  return response.json();
};

export const createWorkTask = async (
  workTask: WorkTaskForm
): Promise<WorkTask> => {
  const response = await fetch(`${API_BASE_URL}/work-tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(workTask),
  });
  if (!response.ok) throw new Error('Failed to create work task');
  return response.json();
};

export const updateWorkTask = async (
  id: number,
  workTask: WorkTaskForm
): Promise<WorkTask> => {
  const response = await fetch(`${API_BASE_URL}/work-tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(workTask),
  });
  if (!response.ok) throw new Error('Failed to update work task');
  return response.json();
};

export const deleteWorkTask = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/work-tasks/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete work task');
};

// Incidents
export const fetchIncidents = async (
  seasonId?: string
): Promise<Incident[]> => {
  const url = seasonId
    ? `${API_BASE_URL}/incidents?season_id=${seasonId}`
    : `${API_BASE_URL}/incidents`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch incidents');
  return response.json();
};

export const createIncident = async (
  incident: IncidentForm
): Promise<Incident> => {
  const response = await fetch(`${API_BASE_URL}/incidents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(incident),
  });
  if (!response.ok) throw new Error('Failed to create incident');
  return response.json();
};

export const updateIncident = async (
  id: number,
  incident: IncidentForm
): Promise<Incident> => {
  const response = await fetch(`${API_BASE_URL}/incidents/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(incident),
  });
  if (!response.ok) throw new Error('Failed to update incident');
  return response.json();
};

export const deleteIncident = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/incidents/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete incident');
};

// Helper function to find or create developer
export const findOrCreateDeveloper = async (
  developerId: string
): Promise<Developer> => {
  // If developerId is a number (existing developer), fetch it
  if (!isNaN(Number(developerId))) {
    const developers = await fetchDevelopers();
    const developer = developers.find(d => d.id === Number(developerId));
    console.log('developer', developer);
    if (developer) {
      return developer;
    }
  }

  // If not found or developerId is a string (new developer name), create new developer
  const newDeveloper = await createDeveloper({
    name: developerId,
    email: `${developerId.toLowerCase().replace(/\s+/g, '.')}@company.com`,
    position: 'Developer',
    hire_date: new Date(),
    is_active: true,
  });

  return newDeveloper;
};

// Seasons
export const fetchSeasons = async (): Promise<Season[]> => {
  const response = await fetch(`${API_BASE_URL}/seasons`);
  if (!response.ok) throw new Error('Failed to fetch seasons');
  return response.json();
};

export const fetchCurrentSeason = async (): Promise<Season> => {
  const response = await fetch(`${API_BASE_URL}/seasons/current/season`);
  if (!response.ok) throw new Error('Failed to fetch current season');
  return response.json();
};

export const createSeason = async (
  season: Partial<Season>
): Promise<Season> => {
  const response = await fetch(`${API_BASE_URL}/seasons`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(season),
  });
  if (!response.ok) throw new Error('Failed to create season');
  return response.json();
};

export const updateSeason = async (
  id: string,
  season: Partial<Season>
): Promise<Season> => {
  const response = await fetch(`${API_BASE_URL}/seasons/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(season),
  });
  if (!response.ok) throw new Error('Failed to update season');
  return response.json();
};

export const deleteSeason = async (id: string): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/seasons/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete season');
};
