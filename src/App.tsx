import React, { useState, useEffect } from 'react';
import { MantineProvider } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { Notifications } from '@mantine/notifications';
import { ModalsProvider } from '@mantine/modals';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/dates/styles.css';
import 'dayjs/locale/ru';
import { fetchDevelopers, fetchProjects } from './services/api';
import WorkIncidentsView from './components/WorkIncidentsView';
import { Developer, Project } from './types';

function App() {
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      console.log('🔄 Загружаем данные...');

      const [developersData, projectsData] = await Promise.all([
        fetchDevelopers(),
        fetchProjects(),
      ]);

      console.log('✅ Данные загружены:', {
        developers: developersData.length,
        projects: projectsData.length,
      });

      setDevelopers(developersData);
      setProjects(projectsData);
    } catch (err) {
      console.error('❌ Ошибка загрузки данных:', err);
      setError('Ошибка загрузки данных: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <MantineProvider>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            fontSize: '18px',
            color: '#666',
          }}
        >
          Загрузка...
        </div>
      </MantineProvider>
    );
  }

  if (error) {
    return (
      <MantineProvider>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            fontSize: '18px',
            color: '#d63031',
            padding: '20px',
          }}
        >
          <div style={{ marginBottom: '20px' }}>❌ Ошибка загрузки данных</div>
          <div style={{ fontSize: '14px', color: '#666', textAlign: 'center' }}>
            {error}
          </div>
          <button
            onClick={loadInitialData}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              backgroundColor: '#74b9ff',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
            }}
          >
            Попробовать снова
          </button>
        </div>
      </MantineProvider>
    );
  }

  return (
    <MantineProvider>
      <DatesProvider settings={{ locale: 'ru' }}>
        <Notifications />
        <ModalsProvider>
          <div
            style={{ maxWidth: '1400px', margin: '0 auto', padding: '50px' }}
          >
            {error && (
              <div
                style={{
                  maxWidth: '1400px',
                  margin: '0 auto 20px',
                  backgroundColor: '#fee2e2',
                  color: '#991b1b',
                  padding: '12px',
                  borderRadius: '6px',
                }}
              >
                {error}
                <button
                  onClick={() => setError(null)}
                  style={{
                    marginLeft: '10px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  ✕
                </button>
              </div>
            )}
            <WorkIncidentsView
              developers={developers}
              projects={projects}
              onDevelopersUpdate={setDevelopers}
              onProjectsUpdate={setProjects}
            />
          </div>
        </ModalsProvider>
      </DatesProvider>
    </MantineProvider>
  );
}

export default App;
