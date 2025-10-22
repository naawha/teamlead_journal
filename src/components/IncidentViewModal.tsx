import React from 'react';
import { Modal, Stack, Button, Text, Group, Tooltip } from '@mantine/core';
import ColorIndicator from './common/ColorIndicator';
import { IconEdit, IconTrash } from '@tabler/icons-react';
import { Incident } from '../types';
import { formatDate, getDateTooltip } from '../utils/dateFormat';

interface IncidentViewModalProps {
  opened: boolean;
  onClose: () => void;
  incident: Incident | null;
  onEdit: (incident: Incident) => void;
  onDelete: (id: number) => void;
}

const IncidentViewModal: React.FC<IncidentViewModalProps> = ({
  opened,
  onClose,
  incident,
  onEdit,
  onDelete,
}) => {
  if (!incident) return null;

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
        return 'green';
    }
  };

  console.log('incident', incident);
  console.log('incident.scale', incident.scale);
  console.log('getScaleColor', getScaleColor(incident.scale));
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap='xs' align='center'>
          <ColorIndicator color={getScaleColor(incident.scale) as any} />
          <Text fw={600}>
            Инцидент{' '}
            {new Date(incident.date).toLocaleDateString('ru-RU', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            })}
          </Text>
        </Group>
      }
      size='md'
    >
      <Stack>
        <Tooltip label={getDateTooltip(incident.date)}>
          <Text size='sm' c='dimmed'>
            {incident.developer_name}, {incident.project_name}
          </Text>
        </Tooltip>

        <div>
          <Text>{incident.description}</Text>
        </div>

        <Group justify='space-between' mt='md'>
          <Button
            color='red'
            leftSection={<IconTrash size={16} />}
            onClick={() => {
              onDelete(incident.id);
              onClose();
            }}
          >
            Удалить
          </Button>
          <Button
            variant='outline'
            leftSection={<IconEdit size={16} />}
            onClick={() => {
              onEdit(incident);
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

export default IncidentViewModal;
