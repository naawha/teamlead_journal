import React, { useState, useMemo } from 'react';
import {
  Paper,
  Title,
  Button,
  Select,
  Table,
  Badge,
  Group,
  Text,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconUser,
  IconCalendar,
  IconSquareCheck,
} from '@tabler/icons-react';
import { Developer, Project, WorkTask } from '../types';
import { SIZE_OPTIONS, QUALITY_OPTIONS } from '../types';
import ColorIndicator from './common/ColorIndicator';
import { formatDate, getDateTooltip } from '../utils/dateFormat';

interface WorkTableProps {
  workTasks: WorkTask[];
  developers: Developer[];
  projects: Project[];
  workDeveloperFilter: string;
  workProjectFilter: string;
  onWorkDeveloperFilterChange: (value: string) => void;
  onWorkProjectFilterChange: (value: string) => void;
  onViewWork: (work: WorkTask) => void;
  onAddWork: () => void;
}

const WorkTable: React.FC<WorkTableProps> = ({
  workTasks,
  developers,
  projects,
  workDeveloperFilter,
  workProjectFilter,
  onWorkDeveloperFilterChange,
  onWorkProjectFilterChange,
  onViewWork,
  onAddWork,
}) => {
  const [sortOption, setSortOption] = useState<string>('date_desc');
  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'gold':
        return 'gold';
      case 'silver':
        return 'silver';
      case 'bronze':
        return 'bronze';
      case 'brown':
        return 'brown';
      case 'diamond':
        return 'diamond';
      default:
        return 'gray';
    }
  };

  const getSizeLabel = (size: string) => {
    const option = SIZE_OPTIONS.find(opt => opt.value === size);
    return option ? option.label : size;
  };

  const getQualityLabel = (quality: string) => {
    const option = QUALITY_OPTIONS.find(opt => opt.value === quality);
    return option ? option.label : quality;
  };

  // Логика сортировки
  const sortedWorkTasks = useMemo(() => {
    const sorted = [...workTasks].sort((a, b) => {
      let comparison = 0;

      if (sortOption.startsWith('date')) {
        const dateA = new Date(a.completion_date).getTime();
        const dateB = new Date(b.completion_date).getTime();
        comparison = dateA - dateB;
      } else if (sortOption.startsWith('size')) {
        const sizeOrder = { S: 1, M: 2, L: 3, XL: 4, XXL: 5 };
        const sizeA = sizeOrder[a.size as keyof typeof sizeOrder] || 0;
        const sizeB = sizeOrder[b.size as keyof typeof sizeOrder] || 0;
        comparison = sizeA - sizeB;
      }

      return sortOption.endsWith('_desc') ? -comparison : comparison;
    });

    return sorted;
  }, [workTasks, sortOption]);

  const handleSortChange = (value: string) => {
    setSortOption(value);
  };

  return (
    <Paper p='md' withBorder>
      <Group justify='space-between' mb='md'>
        <Title order={3} c='blue'>
          <IconSquareCheck
            size={20}
            style={{ marginRight: '8px', verticalAlign: 'middle' }}
          />
          Задачи
        </Title>
        <Button
          leftSection={<IconPlus size={16} />}
          onClick={onAddWork}
          size='sm'
        >
          Добавить задачу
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
          value={workDeveloperFilter}
          onChange={value => onWorkDeveloperFilterChange(value || '')}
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
          value={workProjectFilter}
          onChange={value => onWorkProjectFilterChange(value || '')}
          size='xs'
          style={{ minWidth: 120 }}
        />

        <Select
          placeholder='Сортировка'
          data={[
            { value: 'date_asc', label: '↑ Дата' },
            { value: 'date_desc', label: '↓ Дата' },
            { value: 'size_asc', label: '↑ Размер' },
            { value: 'size_desc', label: '↓ Размер' },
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
            <Table.Th>Название</Table.Th>
            <Table.Th>Разработчик</Table.Th>
            <Table.Th>Дата</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {sortedWorkTasks.map(task => (
            <Table.Tr
              key={task.id}
              style={{ cursor: 'pointer' }}
              onClick={() => onViewWork(task)}
            >
              <Table.Td style={{ width: '80px' }}>
                <Group gap='xs' align='center'>
                  <ColorIndicator
                    color={getQualityColor(task.quality) as any}
                  />
                  <Text>{task.size}</Text>
                </Group>
              </Table.Td>
              <Table.Td>
                <Text fw={500}>{task.title}</Text>
              </Table.Td>
              <Table.Td>
                <Text>{task.developer_name}</Text>
              </Table.Td>
              <Table.Td>
                <Tooltip label={getDateTooltip(task.completion_date)}>
                  <Text>{formatDate(task.completion_date)}</Text>
                </Tooltip>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Paper>
  );
};

export default WorkTable;
