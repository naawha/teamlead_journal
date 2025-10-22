import React, { useState, useEffect } from 'react';
import {
  Grid,
  Alert,
  Tabs,
  Container,
  Flex,
  Title,
  Group,
  Button,
  Badge,
  SegmentedControl,
} from '@mantine/core';
import { IconUser, IconCalendar, IconCalendarEvent } from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';
import {
  fetchWorkTasks,
  fetchIncidents,
  deleteWorkTask,
  deleteIncident,
  fetchDevelopers,
  fetchProjects,
  fetchSeasons,
  fetchCurrentSeason,
} from '../services/api';
import {
  Developer,
  Project,
  WorkTask,
  Incident,
  Season,
  getCurrentSeason,
  getAvailableSeasons,
} from '../types';

// CSS стили для адаптивности
const styles = `
  .mobile-view {
    display: block;
  }
  
  .desktop-view {
    display: none;
  }
  
  @media (min-width: 1000px) {
    .mobile-view {
      display: none;
    }
    
    .desktop-view {
      display: block;
    }
  }
`;

// Добавляем стили в head
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

// Импортируем новые компоненты
import DeveloperModal from './DeveloperModal';
import ProjectModal from './ProjectModal';
import WorkModal from './WorkModal';
import IncidentModal from './IncidentModal';
import WorkViewModal from './WorkViewModal';
import IncidentViewModal from './IncidentViewModal';
import WorkTable from './WorkTable';
import IncidentTable from './IncidentTable';

interface WorkIncidentsViewProps {
  developers: Developer[];
  projects: Project[];
  onDevelopersUpdate?: (developers: Developer[]) => void;
  onProjectsUpdate?: (projects: Project[]) => void;
}

const WorkIncidentsView: React.FC<WorkIncidentsViewProps> = ({
  developers,
  projects,
  onDevelopersUpdate,
  onProjectsUpdate,
}) => {
  const [workTasks, setWorkTasks] = useState<WorkTask[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentSeason, setCurrentSeason] = useState<Season | null>(null);
  const [availableSeasons, setAvailableSeasons] = useState<Season[]>([]);

  // Фильтры
  const [workDeveloperFilter, setWorkDeveloperFilter] = useState<string>('');
  const [workProjectFilter, setWorkProjectFilter] = useState<string>('');
  const [incidentDeveloperFilter, setIncidentDeveloperFilter] =
    useState<string>('');
  const [incidentProjectFilter, setIncidentProjectFilter] =
    useState<string>('');

  // Адаптивность - переключатель между вкладками
  const [activeTab, setActiveTab] = useState<'work' | 'incidents'>('work');

  // Модальные окна
  const [
    developersModalOpened,
    { open: openDevelopersModal, close: closeDevelopersModal },
  ] = useDisclosure(false);
  const [
    projectsModalOpened,
    { open: openProjectsModal, close: closeProjectsModal },
  ] = useDisclosure(false);
  const [workModalOpened, { open: openWorkModal, close: closeWorkModal }] =
    useDisclosure(false);
  const [
    incidentModalOpened,
    { open: openIncidentModal, close: closeIncidentModal },
  ] = useDisclosure(false);
  const [
    workViewModalOpened,
    { open: openWorkViewModal, close: closeWorkViewModal },
  ] = useDisclosure(false);
  const [
    incidentViewModalOpened,
    { open: openIncidentViewModal, close: closeIncidentViewModal },
  ] = useDisclosure(false);

  // Редактируемые элементы
  const [editingWork, setEditingWork] = useState<WorkTask | null>(null);
  const [editingIncident, setEditingIncident] = useState<Incident | null>(null);

  // Просматриваемые элементы
  const [viewingWork, setViewingWork] = useState<WorkTask | null>(null);
  const [viewingIncident, setViewingIncident] = useState<Incident | null>(null);

  // Загрузка сезонов при монтировании компонента
  useEffect(() => {
    loadSeasons();
  }, []);

  // Загрузка данных при изменении текущего сезона
  useEffect(() => {
    if (currentSeason) {
      loadData();
    }
  }, [currentSeason]);

  const loadSeasons = async () => {
    try {
      setLoading(true);
      const seasons = await fetchSeasons();
      setAvailableSeasons(seasons);

      // Находим текущий сезон
      const current = seasons.find(season => season.is_current) || seasons[0];
      if (current) {
        setCurrentSeason(current);
      }
    } catch (err) {
      setError('Ошибка загрузки сезонов: ' + (err as Error).message);
      // Fallback к статическим сезонам
      const fallbackSeasons = getAvailableSeasons();
      setAvailableSeasons(fallbackSeasons);
      setCurrentSeason(getCurrentSeason());
    }
  };

  const loadData = async () => {
    if (!currentSeason) return;

    try {
      setLoading(true);

      const [workData, incidentData] = await Promise.all([
        fetchWorkTasks(currentSeason.id),
        fetchIncidents(currentSeason.id),
      ]);
      setWorkTasks(workData);
      setIncidents(incidentData);
    } catch (err) {
      setError('Ошибка загрузки данных: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // Обработчики для задач
  const handleEditWork = (work: WorkTask) => {
    setEditingWork(work);
    openWorkModal();
  };

  const handleDeleteWork = async (id: number) => {
    if (window.confirm('Удалить эту задачу?')) {
      try {
        await deleteWorkTask(id);
        await loadData();
      } catch (err) {
        setError('Ошибка удаления задачи: ' + (err as Error).message);
      }
    }
  };

  const handleAddWork = () => {
    setEditingWork(null);
    openWorkModal();
  };

  const handleViewWork = (work: WorkTask) => {
    setViewingWork(work);
    openWorkViewModal();
  };

  const handleWorkTasksUpdate = async () => {
    if (!currentSeason) return;
    const updated = await fetchWorkTasks(currentSeason.id);
    setWorkTasks(updated);
  };

  // Обработчики для инцидентов
  const handleEditIncident = (incident: Incident) => {
    setEditingIncident(incident);
    openIncidentModal();
  };

  const handleDeleteIncident = async (id: number) => {
    if (window.confirm('Удалить этот инцидент?')) {
      try {
        await deleteIncident(id);
        await loadData();
      } catch (err) {
        setError('Ошибка удаления инцидента: ' + (err as Error).message);
      }
    }
  };

  const handleAddIncident = () => {
    setEditingIncident(null);
    openIncidentModal();
  };

  const handleViewIncident = (incident: Incident) => {
    setViewingIncident(incident);
    openIncidentViewModal();
  };

  const handleIncidentsUpdate = async () => {
    if (!currentSeason) return;
    const updated = await fetchIncidents(currentSeason.id);
    setIncidents(updated);
  };

  // Обработчики для разработчиков и проектов
  const handleDevelopersUpdate = async (updatedDevelopers: Developer[]) => {
    if (onDevelopersUpdate) {
      onDevelopersUpdate(updatedDevelopers);
    }
  };

  const handleProjectsUpdate = async (updatedProjects: Project[]) => {
    if (onProjectsUpdate) {
      onProjectsUpdate(updatedProjects);
    }
  };

  // Фильтрация данных
  const filteredWorkTasks = workTasks.filter(
    task =>
      (!workDeveloperFilter ||
        task.developer_id.toString() === workDeveloperFilter) &&
      (!workProjectFilter || task.project_id.toString() === workProjectFilter)
  );

  const filteredIncidents = incidents.filter(
    incident =>
      (!incidentDeveloperFilter ||
        incident.developer_id.toString() === incidentDeveloperFilter) &&
      (!incidentProjectFilter ||
        incident.project_id.toString() === incidentProjectFilter)
  );

  if (loading) {
    return <div>Загрузка...</div>;
  }

  return (
    <>
      <style>{`
        @media (max-width: 600px) {
          .header-button {
            padding: 4px 8px !important;
            font-size: 12px !important;
          }
        }
        @media (max-width: 500px) {
          .button-text {
            display: none !important;
          }
          .header-button .mantine-Button-section {
            margin-right: 0 !important;
          }
          .header-button {
            justify-content: center !important;
          }
          .header-button-group {
            --group-justify: end !important;
          }
        }
      `}</style>
      <Container size='xl'>
        {error && (
          <Alert
            color='red'
            mb='md'
            onClose={() => setError(null)}
            withCloseButton
          >
            {error}
          </Alert>
        )}

        {/* Кнопки управления */}
        <Flex justify='space-between' align='center' mb='md' gap='md'>
          <Title order={2} style={{ flex: 1, minWidth: 0 }}>
            Журнал разработки
          </Title>
          <Group
            className='header-button-group'
            style={{
              flexShrink: 0,
              minWidth: '200px',
              alignSelf: 'flex-start',
            }}
          >
            <Button
              leftSection={<IconUser size={16} />}
              onClick={openDevelopersModal}
              variant='outline'
              size='sm'
              className='header-button'
            >
              <span className='button-text'>Разработчики</span>
            </Button>
            <Button
              leftSection={<IconCalendar size={16} />}
              onClick={openProjectsModal}
              variant='outline'
              size='sm'
              className='header-button'
            >
              <span className='button-text'>Проекты</span>
            </Button>
          </Group>
        </Flex>

        {/* Сезонные вкладки */}
        {currentSeason && (
          <Tabs
            value={currentSeason.id}
            onChange={value => {
              const season = availableSeasons.find(s => s.id === value);
              if (season) setCurrentSeason(season);
            }}
            mb='lg'
          >
            <Tabs.List>
              {availableSeasons.map(season => (
                <Tabs.Tab
                  key={season.id}
                  value={season.id}
                  leftSection={<IconCalendarEvent size={16} />}
                >
                  {season.name}
                  {season.isCurrent && (
                    <Badge size='xs' color='blue' ml='xs'>
                      Текущий
                    </Badge>
                  )}
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs>
        )}

        {/* Мобильный режим - переключатель между вкладками */}
        <div>
          <SegmentedControl
            value={activeTab}
            onChange={value => setActiveTab(value as 'work' | 'incidents')}
            data={[
              { label: 'Разработка', value: 'work' },
              { label: 'Инциденты', value: 'incidents' },
            ]}
            mb='lg'
            fullWidth
          />

          {activeTab === 'work' && (
            <WorkTable
              workTasks={filteredWorkTasks}
              developers={developers}
              projects={projects}
              workDeveloperFilter={workDeveloperFilter}
              workProjectFilter={workProjectFilter}
              onWorkDeveloperFilterChange={setWorkDeveloperFilter}
              onWorkProjectFilterChange={setWorkProjectFilter}
              onViewWork={handleViewWork}
              onAddWork={handleAddWork}
            />
          )}

          {activeTab === 'incidents' && (
            <IncidentTable
              incidents={filteredIncidents}
              developers={developers}
              projects={projects}
              incidentDeveloperFilter={incidentDeveloperFilter}
              incidentProjectFilter={incidentProjectFilter}
              onIncidentDeveloperFilterChange={setIncidentDeveloperFilter}
              onIncidentProjectFilterChange={setIncidentProjectFilter}
              onViewIncident={handleViewIncident}
              onAddIncident={handleAddIncident}
            />
          )}
        </div>

        {/* Модальные окна */}
        <DeveloperModal
          opened={developersModalOpened}
          onClose={closeDevelopersModal}
          developers={developers}
          onDevelopersUpdate={handleDevelopersUpdate}
          onError={setError}
        />

        <ProjectModal
          opened={projectsModalOpened}
          onClose={closeProjectsModal}
          projects={projects}
          onProjectsUpdate={handleProjectsUpdate}
          onError={setError}
        />

        <WorkModal
          opened={workModalOpened}
          onClose={closeWorkModal}
          editingWork={editingWork}
          developers={developers}
          projects={projects}
          currentSeasonId={currentSeason?.id || ''}
          onWorkTasksUpdate={handleWorkTasksUpdate}
          onError={setError}
        />

        <IncidentModal
          opened={incidentModalOpened}
          onClose={closeIncidentModal}
          editingIncident={editingIncident}
          developers={developers}
          projects={projects}
          currentSeasonId={currentSeason?.id || ''}
          onIncidentsUpdate={handleIncidentsUpdate}
          onError={setError}
        />

        <WorkViewModal
          opened={workViewModalOpened}
          onClose={closeWorkViewModal}
          workTask={viewingWork}
          onEdit={handleEditWork}
          onDelete={handleDeleteWork}
        />

        <IncidentViewModal
          opened={incidentViewModalOpened}
          onClose={closeIncidentViewModal}
          incident={viewingIncident}
          onEdit={handleEditIncident}
          onDelete={handleDeleteIncident}
        />
      </Container>
    </>
  );
};

export default WorkIncidentsView;
