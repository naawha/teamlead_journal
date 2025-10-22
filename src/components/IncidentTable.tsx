import React, { useState, useMemo } from 'react';
import {
  Paper,
  Title,
  Button,
  Select,
  Table,
  Group,
  Text,
  Tooltip,
} from '@mantine/core';
import { IconPlus, IconExclamationMark } from '@tabler/icons-react';
import { Developer, Incident, Project } from '../types';
import ColorIndicator from './common/ColorIndicator';
import { formatDate, getDateTooltip } from '../utils/dateFormat';

interface IncidentTableProps {
  incidents: Incident[];
  developers: Developer[];
  projects: Project[];
  incidentDeveloperFilter: string;
  incidentProjectFilter: string;
  onIncidentDeveloperFilterChange: (value: string) => void;
  onIncidentProjectFilterChange: (value: string) => void;
  onViewIncident: (incident: Incident) => void;
  onAddIncident: () => void;
}

const IncidentTable: React.FC<IncidentTableProps> = ({
  incidents,
  developers,
  projects,
  incidentDeveloperFilter,
  incidentProjectFilter,
  onIncidentDeveloperFilterChange,
  onIncidentProjectFilterChange,
  onViewIncident,
  onAddIncident,
}) => {
  const [sortOption, setSortOption] = useState<string>('date_desc');

  const getScaleColor = (scale: string) => {
    switch (scale) {
      case 'minor':
        return 'green';
      case 'medium':
        return 'yellow';
      case 'serious':
        return 'red';
      case 'critical':
        return 'black';
      default:
        return 'gray';
    }
  };

  // Логика сортировки
  const sortedIncidents = useMemo(() => {
    const sorted = [...incidents].sort((a, b) => {
      let comparison = 0;

      if (sortOption.startsWith('date')) {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        comparison = dateA - dateB;
      } else if (sortOption.startsWith('scale')) {
        const scaleOrder = { green: 1, yellow: 2, red: 3, black: 4 };
        const scaleA = scaleOrder[a.scale as keyof typeof scaleOrder] || 0;
        const scaleB = scaleOrder[b.scale as keyof typeof scaleOrder] || 0;
        comparison = scaleA - scaleB;
      }

      return sortOption.endsWith('_desc') ? -comparison : comparison;
    });

    return sorted;
  }, [incidents, sortOption]);

  const handleSortChange = (value: string) => {
    setSortOption(value);
  };

  return (
    <Paper p='md' withBorder>
      <Group justify='space-between' mb='md'>
        <Title order={3} c='red'>
          Инциденты
        </Title>
        <Button
          color='red'
          leftSection={<IconPlus size={16} />}
          onClick={onAddIncident}
          size='sm'
        >
          Добавить инцидент
        </Button>
      </Group>

      <Group mb='md' gap='xs' wrap='nowrap'>
        <Select
          placeholder='Разработчик'
          data={[
            { value: '', label: 'Все' },
            ...developers.map(dev => ({
              value: dev.id.toString(),
              label: dev.name,
            })),
          ]}
          value={incidentDeveloperFilter}
          onChange={value => onIncidentDeveloperFilterChange(value || '')}
          size='xs'
          style={{ minWidth: 120 }}
        />

        <Select
          placeholder='Проект'
          data={[
            { value: '', label: 'Все' },
            ...projects
              .filter(proj => proj.active)
              .map(proj => ({ value: proj.id.toString(), label: proj.name })),
          ]}
          value={incidentProjectFilter}
          onChange={value => onIncidentProjectFilterChange(value || '')}
          size='xs'
          style={{ minWidth: 120 }}
        />

        <Select
          placeholder='Сортировка'
          data={[
            { value: 'date_asc', label: '↑ Дата' },
            { value: 'date_desc', label: '↓ Дата' },
            { value: 'scale_asc', label: '↑ Масштаб' },
            { value: 'scale_desc', label: '↓ Масштаб' },
          ]}
          value={sortOption}
          onChange={value => handleSortChange(value || 'date_desc')}
          size='xs'
          style={{ minWidth: 120 }}
          renderOption={({ option, checked }) => (
            <span style={{ fontWeight: checked ? 'bold' : 'normal' }}>
              {option.label}
            </span>
          )}
          checkIconPosition='right'
        />
      </Group>

      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th style={{ width: '80px' }}></Table.Th>
            <Table.Th>Разработчик</Table.Th>
            <Table.Th>Проект</Table.Th>
            <Table.Th>Дата</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {sortedIncidents.map(incident => (
            <Table.Tr
              key={incident.id}
              style={{ cursor: 'pointer' }}
              onClick={() => onViewIncident(incident)}
            >
              <Table.Td style={{ width: '80px' }}>
                <ColorIndicator color={getScaleColor(incident.scale) as any} />
              </Table.Td>
              <Table.Td>
                <Text>{incident.developer_name}</Text>
              </Table.Td>
              <Table.Td>
                <Text>{incident.project_name}</Text>
              </Table.Td>
              <Table.Td>
                <Tooltip label={getDateTooltip(incident.date)}>
                  <Text>{formatDate(incident.date)}</Text>
                </Tooltip>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Paper>
  );
};

export default IncidentTable;
