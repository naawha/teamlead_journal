export interface Developer {
  id: number;
  name: string;
  email?: string;
  position?: string;
  hire_date?: string;
  is_active: boolean;
  created_at: string;
}

export interface Project {
  id: number;
  name: string;
  code?: string;
  active: boolean;
  created_at: string;
}

// Инцидент - дата, сотрудник, масштаб (зеленый, желтый, красный, черный), описание, проект, сезон
export interface Incident {
  id: number;
  date: string;
  developer_id: number;
  project_id: number;
  season_id: string;
  scale: 'green' | 'yellow' | 'red' | 'black';
  description: string;
  created_at: string;
  developer_name?: string;
  project_name?: string;
}

// Разработка - дата окончания, сотрудник, проект, размер (S, M, L, XL, XXL), качество результата (золото, серебро, бронза, коричневый, алмаз), название, описание, ссылка на задачу, сезон
export interface WorkTask {
  id: number;
  completion_date: string;
  developer_id: number;
  project_id: number;
  season_id: string;
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  quality: 'gold' | 'silver' | 'bronze' | 'brown' | 'diamond';
  title: string;
  description: string;
  task_link?: string;
  created_at: string;
  developer_name?: string;
  project_name?: string;
}

export interface WorkTaskForm {
  completion_date: Date;
  developer_id: string;
  project_id: string;
  season_id: string;
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  quality: 'gold' | 'silver' | 'bronze' | 'brown' | 'diamond';
  title: string;
  description: string;
  task_link: string;
}

export interface IncidentForm {
  date: Date;
  developer_id: string;
  project_id: string;
  season_id: string;
  scale: 'green' | 'yellow' | 'red' | 'black';
  description: string;
}

export interface DeveloperForm {
  name: string;
  email: string;
  position: string;
  hire_date: Date | null;
  is_active: boolean;
}

export interface ProjectForm {
  name: string;
  code?: string;
  active: boolean;
}

// Константы для селектов
export const SIZE_OPTIONS = [
  { value: 'S', label: 'S - Маленькая' },
  { value: 'M', label: 'M - Средняя' },
  { value: 'L', label: 'L - Большая' },
  { value: 'XL', label: 'XL - Очень большая' },
  { value: 'XXL', label: 'XXL - Огромная' },
];

export const QUALITY_OPTIONS = [
  { value: 'diamond', label: 'Превосходный' },
  { value: 'gold', label: 'Прекрасный' },
  { value: 'silver', label: 'Хороший' },
  { value: 'bronze', label: 'Средний' },
  { value: 'brown', label: 'Плохой' },
];

export const SCALE_OPTIONS = [
  { value: 'minor', label: 'Незначительный' },
  { value: 'medium', label: 'Средний' },
  { value: 'serious', label: 'Серьезный' },
  { value: 'critical', label: 'Критический' },
];

// Сезонная навигация
export interface Season {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  created_at?: string;
  startDate?: Date; // Для совместимости с существующим кодом
  endDate?: Date; // Для совместимости с существующим кодом
  isCurrent?: boolean; // Для совместимости с существующим кодом
}

export const getCurrentSeason = (): Season => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-12

  // Сезон начинается 1 сентября
  let seasonStartYear = currentYear;
  if (currentMonth < 9) {
    seasonStartYear = currentYear - 1;
  }

  const seasonEndYear = seasonStartYear + 1;
  const startDate = new Date(seasonStartYear, 8, 1); // 1 сентября
  const endDate = new Date(seasonEndYear, 7, 31); // 31 августа

  return {
    id: `${seasonStartYear}-${seasonEndYear}`,
    name: `Сезон ${seasonStartYear}-${seasonEndYear}`,
    start_date: startDate.toISOString().split('T')[0],
    end_date: endDate.toISOString().split('T')[0],
    is_current: now >= startDate && now <= endDate,
    startDate,
    endDate,
    isCurrent: now >= startDate && now <= endDate,
  };
};

export const getAvailableSeasons = (): Season[] => {
  const currentSeason = getCurrentSeason();
  const seasons: Season[] = [currentSeason];

  // Добавляем предыдущие сезоны (последние 5 лет)
  for (let i = 1; i <= 5; i++) {
    const year = currentSeason.startDate!.getFullYear() - i;
    const startDate = new Date(year, 8, 1);
    const endDate = new Date(year + 1, 7, 31);

    seasons.push({
      id: `${year}-${year + 1}`,
      name: `Сезон ${year}-${year + 1}`,
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
      is_current: false,
      startDate,
      endDate,
      isCurrent: false,
    });
  }

  return seasons;
};
