import React from 'react';
import { Modal, Stack, Button, Text, Group, Tooltip } from '@mantine/core';
import ColorIndicator from './common/ColorIndicator';
import { IconEdit, IconTrash } from '@tabler/icons-react';
import { WorkTask } from '../types';
import { formatDate, getDateTooltip } from '../utils/dateFormat';

interface WorkViewModalProps {
  opened: boolean;
  onClose: () => void;
  workTask: WorkTask | null;
  onEdit: (work: WorkTask) => void;
  onDelete: (id: number) => void;
}

const WorkViewModal: React.FC<WorkViewModalProps> = ({
  opened,
  onClose,
  workTask,
  onEdit,
  onDelete,
}) => {
  if (!workTask) return null;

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

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap='xs' align='center'>
          <ColorIndicator color={getQualityColor(workTask.quality) as any} />
          <Text size='sm'>{workTask.size}</Text>
          {workTask.task_link ? (
            <Text
              component='a'
              href={workTask.task_link}
              target='_blank'
              rel='noopener noreferrer'
              fw={600}
              style={{
                color: 'inherit',
                textDecoration: 'underline',
                cursor: 'pointer',
              }}
            >
              {workTask.title}
            </Text>
          ) : (
            <Text fw={600}>{workTask.title}</Text>
          )}
        </Group>
      }
      size='md'
    >
      <Stack>
        <Group gap='md' align='center'>
          <Text size='sm' c='dimmed'>
            {workTask.developer_name},{' '}
            <Tooltip label={getDateTooltip(workTask.completion_date)} withArrow>
              <Text component='span' style={{ cursor: 'help' }}>
                {formatDate(workTask.completion_date)}
              </Text>
            </Tooltip>
            , {workTask.project_name}
          </Text>
        </Group>

        <div>
          {workTask.description ? (
            <Text>{workTask.description}</Text>
          ) : (
            <Text c='dimmed'>Нет описания</Text>
          )}
        </div>

        <Group justify='space-between' mt='md'>
          <Button
            color='red'
            leftSection={<IconTrash size={16} />}
            onClick={() => {
              onDelete(workTask.id);
              onClose();
            }}
          >
            Удалить
          </Button>
          <Button
            variant='outline'
            leftSection={<IconEdit size={16} />}
            onClick={() => {
              onEdit(workTask);
              onClose();
            }}
          >
            Редактировать
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};

export default WorkViewModal;
