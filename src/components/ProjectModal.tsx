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
import { Form, Field } from 'react-final-form';
import { IconPlus, IconEdit, IconTrash } from '@tabler/icons-react';
import { Project, ProjectForm } from '../types';
import {
  createProject,
  updateProject,
  deleteProject,
  fetchProjects,
} from '../services/api';

interface ProjectModalProps {
  opened: boolean;
  onClose: () => void;
  projects: Project[];
  onProjectsUpdate: (projects: Project[]) => void;
  onError: (error: string) => void;
}

const ProjectModal: React.FC<ProjectModalProps> = ({
  opened,
  onClose,
  projects,
  onProjectsUpdate,
  onError,
}) => {
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const getInitialValues = (): ProjectForm => {
    if (editingProject) {
      return {
        name: editingProject.name,
        code: editingProject.code || '',
        active: editingProject.active,
      };
    }
    return {
      name: '',
      code: '',
      active: true,
    };
  };

  const validateCode = (value: string) => {
    if (value && !/^[A-Z]+$/.test(value)) {
      return 'Код должен содержать только заглавные латинские буквы';
    }
    return undefined;
  };

  const handleSubmit = async (values: ProjectForm) => {
    try {
      const payload = {
        name: values.name,
        code: values.code || undefined,
        active: values.active,
      };

      if (editingProject) {
        await updateProject(editingProject.id, payload as any);
      } else {
        await createProject(payload as any);
      }

      const updated = await fetchProjects();
      onProjectsUpdate(updated);
      resetForm();
    } catch (err) {
      onError(
        `Ошибка ${editingProject ? 'обновления' : 'создания'} проекта: ` +
          (err as Error).message
      );
    }
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setIsCreating(false);
  };

  const handleDeleteProject = async (id: number) => {
    if (window.confirm('Деактивировать этот проект?')) {
      try {
        await deleteProject(id);
        const updated = await fetchProjects();
        onProjectsUpdate(updated);
      } catch (err) {
        onError('Ошибка деактивации проекта: ' + (err as Error).message);
      }
    }
  };

  const resetForm = () => {
    setEditingProject(null);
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
        editingProject
          ? 'Редактировать проект'
          : isCreating
            ? 'Добавить проект'
            : 'Управление проектами'
      }
      size='lg'
    >
      <Stack>
        {!editingProject && !isCreating && (
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => setIsCreating(true)}
            mb='md'
          >
            Добавить проект
          </Button>
        )}

        {(editingProject || isCreating) && (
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
                        label='Название'
                        value={input.value}
                        onChange={input.onChange}
                        error={meta.touched && meta.error}
                        required
                      />
                    )}
                  </Field>

                  <Field name='code' validate={validateCode}>
                    {({ input, meta }: { input: any; meta: any }) => (
                      <TextInput
                        label='Код (опционально)'
                        placeholder='Например: PROJ'
                        value={input.value}
                        onChange={input.onChange}
                        error={meta.touched && meta.error}
                        description='Только заглавные латинские буквы'
                      />
                    )}
                  </Field>

                  <Field name='active'>
                    {({ input }: { input: any }) => (
                      <Switch
                        label='Активен'
                        checked={input.value}
                        onChange={input.onChange}
                      />
                    )}
                  </Field>

                  <Group
                    justify={editingProject ? 'space-between' : 'flex-end'}
                    mt='md'
                  >
                    {editingProject && (
                      <Button
                        color='red'
                        leftSection={<IconTrash size={16} />}
                        onClick={() =>
                          handleDeleteProject(editingProject?.id || 0)
                        }
                      >
                        Удалить
                      </Button>
                    )}
                    <Button type='submit' loading={submitting}>
                      {editingProject ? 'Сохранить' : 'Создать'}
                    </Button>
                  </Group>
                </Stack>
              </form>
            )}
          />
        )}

        {!isCreating && !editingProject && (
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Название</Table.Th>
                <Table.Th>Код</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {projects.map(project => (
                <Table.Tr
                  key={project.id}
                  onClick={() => handleEditProject(project)}
                  style={{
                    cursor: 'pointer',
                    ...(project.active
                      ? { color: 'inherit' }
                      : { color: '#666' }),
                  }}
                >
                  <Table.Td>{project.name}</Table.Td>
                  <Table.Td>{project.code || '-'}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Stack>
    </Modal>
  );
};

export default ProjectModal;
