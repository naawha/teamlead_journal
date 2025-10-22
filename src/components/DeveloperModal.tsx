import React, { useState } from 'react';
import {
  Modal,
  Stack,
  Button,
  TextInput,
  Switch,
  Table,
  Badge,
  Group,
  ActionIcon,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { Form, Field } from 'react-final-form';
import { IconPlus, IconEdit, IconTrash } from '@tabler/icons-react';
import { Developer, DeveloperForm } from '../types';
import {
  createDeveloper,
  updateDeveloper,
  deleteDeveloper,
  fetchDevelopers,
} from '../services/api';

interface DeveloperModalProps {
  opened: boolean;
  onClose: () => void;
  developers: Developer[];
  onDevelopersUpdate: (developers: Developer[]) => void;
  onError: (error: string) => void;
}

const DeveloperModal: React.FC<DeveloperModalProps> = ({
  opened,
  onClose,
  developers,
  onDevelopersUpdate,
  onError,
}) => {
  const [editingDeveloper, setEditingDeveloper] = useState<Developer | null>(
    null
  );
  const [isCreating, setIsCreating] = useState(false);

  const getInitialValues = (): DeveloperForm => {
    if (editingDeveloper) {
      return {
        name: editingDeveloper.name,
        email: editingDeveloper.email || '',
        position: editingDeveloper.position || '',
        hire_date: editingDeveloper.hire_date
          ? new Date(editingDeveloper.hire_date)
          : null,
        is_active: editingDeveloper.is_active,
      };
    }
    return {
      name: '',
      email: '',
      position: '',
      hire_date: null,
      is_active: true,
    };
  };

  const handleSubmit = async (values: DeveloperForm) => {
    try {
      const payload = {
        name: values.name,
        email: values.email || undefined,
        position: values.position || undefined,
        hire_date: values.hire_date
          ? values.hire_date.toISOString().slice(0, 10)
          : undefined,
        is_active: values.is_active,
      };

      if (editingDeveloper) {
        await updateDeveloper(editingDeveloper.id, payload as any);
      } else {
        await createDeveloper(payload as any);
      }

      const updated = await fetchDevelopers();
      onDevelopersUpdate(updated);
      resetForm();
    } catch (err) {
      onError(
        `Ошибка ${editingDeveloper ? 'обновления' : 'создания'} разработчика: ` +
          (err as Error).message
      );
    }
  };

  const handleEditDeveloper = (developer: Developer) => {
    setEditingDeveloper(developer);
    setIsCreating(false);
  };

  const handleDeleteDeveloper = async (id: number) => {
    if (window.confirm('Деактивировать этого разработчика?')) {
      try {
        await deleteDeveloper(id);
        const updated = await fetchDevelopers();
        onDevelopersUpdate(updated);
      } catch (err) {
        onError('Ошибка деактивации разработчика: ' + (err as Error).message);
      }
    }
  };

  const resetForm = () => {
    setEditingDeveloper(null);
    setIsCreating(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        editingDeveloper
          ? 'Редактировать разработчика'
          : isCreating
            ? 'Добавить разработчика'
            : 'Управление разработчиками'
      }
      size='lg'
    >
      <Stack>
        {!editingDeveloper && !isCreating && (
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => setIsCreating(true)}
            mb='md'
          >
            Добавить разработчика
          </Button>
        )}

        {(editingDeveloper || isCreating) && (
          <Form
            onSubmit={handleSubmit}
            initialValues={getInitialValues()}
            render={({
              handleSubmit,
              submitting,
            }: {
              handleSubmit: any;
              submitting: boolean;
            }) => (
              <form onSubmit={handleSubmit}>
                <Stack>
                  <Field name='name'>
                    {({ input, meta }: { input: any; meta: any }) => (
                      <TextInput
                        label='Имя'
                        value={input.value}
                        onChange={input.onChange}
                        error={meta.touched && meta.error}
                        required
                      />
                    )}
                  </Field>

                  <Field name='email'>
                    {({ input }: { input: any }) => (
                      <TextInput
                        label='Email'
                        value={input.value}
                        onChange={input.onChange}
                      />
                    )}
                  </Field>

                  <Field name='position'>
                    {({ input }: { input: any }) => (
                      <TextInput
                        label='Должность'
                        value={input.value}
                        onChange={input.onChange}
                      />
                    )}
                  </Field>

                  <Field name='hire_date'>
                    {({ input }: { input: any }) => (
                      <DateInput
                        label='Дата найма'
                        value={input.value}
                        onChange={input.onChange}
                      />
                    )}
                  </Field>

                  <Field name='is_active'>
                    {({ input }: { input: any }) => (
                      <Switch
                        label='Активен'
                        checked={input.value}
                        onChange={input.onChange}
                      />
                    )}
                  </Field>
                  <Group
                    justify={editingDeveloper ? 'space-between' : 'flex-end'}
                    mt='md'
                  >
                    {editingDeveloper && (
                      <Button
                        color='red'
                        leftSection={<IconTrash size={16} />}
                        onClick={() =>
                          handleDeleteDeveloper(editingDeveloper?.id || 0)
                        }
                      >
                        Удалить
                      </Button>
                    )}
                    <Button type='submit' loading={submitting}>
                      {editingDeveloper ? 'Сохранить' : 'Создать'}
                    </Button>
                  </Group>
                </Stack>
              </form>
            )}
          />
        )}

        {!isCreating && !editingDeveloper && (
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Имя</Table.Th>
                <Table.Th>Должность</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {developers.map(dev => (
                <Table.Tr
                  key={dev.id}
                  onClick={() => handleEditDeveloper(dev)}
                  style={{
                    cursor: 'pointer',
                    ...(dev.is_active
                      ? { color: 'inherit' }
                      : { color: '#666' }),
                  }}
                >
                  <Table.Td>{dev.name}</Table.Td>
                  <Table.Td>{dev.position || '-'}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Stack>
    </Modal>
  );
};

export default DeveloperModal;
