import React from 'react';
import {
  Modal,
  Stack,
  Button,
  TextInput,
  Textarea,
  Select,
  Group,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { Form, Field } from 'react-final-form';
import { Developer, Project, WorkTask, WorkTaskForm } from '../types';
import {
  createWorkTask,
  updateWorkTask,
  findOrCreateDeveloper,
  fetchWorkTasks,
} from '../services/api';
import QualityField from './fields/QualityField';
import SizeField from './fields/SizeField';

interface WorkModalProps {
  opened: boolean;
  onClose: () => void;
  editingWork: WorkTask | null;
  developers: Developer[];
  projects: Project[];
  currentSeasonId: string;
  onWorkTasksUpdate: (workTasks: WorkTask[]) => void;
  onError: (error: string) => void;
}

const WorkModal: React.FC<WorkModalProps> = ({
  opened,
  onClose,
  editingWork,
  developers,
  projects,
  currentSeasonId,
  onWorkTasksUpdate,
  onError,
}) => {
  const getInitialValues = (): WorkTaskForm => {
    if (editingWork) {
      return {
        completion_date: new Date(editingWork.completion_date),
        developer_id: editingWork.developer_id.toString(),
        project_id: editingWork.project_id.toString(),
        season_id: editingWork.season_id,
        size: editingWork.size,
        quality: editingWork.quality,
        title: editingWork.title,
        description: editingWork.description,
        task_link: editingWork.task_link || '',
      };
    }
    return {
      completion_date: new Date(),
      developer_id: '',
      project_id: '',
      season_id: currentSeasonId,
      size: 'M',
      quality: 'silver',
      title: '',
      description: '',
      task_link: '',
    };
  };

  const handleSubmit = async (values: WorkTaskForm) => {
    try {
      if (editingWork) {
        await updateWorkTask(editingWork.id, values);
      } else {
        // Найти или создать разработчика
        const developer = await findOrCreateDeveloper(values.developer_id);
        const taskData = {
          ...values,
          developer_id: developer.id.toString(),
        };
        await createWorkTask(taskData);
      }

      const updated = await fetchWorkTasks(currentSeasonId);
      onWorkTasksUpdate(updated);
      onClose();
    } catch (err) {
      onError(
        `Ошибка ${editingWork ? 'обновления' : 'создания'} задачи: ` +
          (err as Error).message
      );
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={editingWork ? 'Редактировать задачу' : 'Добавить задачу'}
      size='md'
    >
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
              <Field name='developer_id'>
                {({ input }: { input: any }) => (
                  <Select
                    label='Разработчик'
                    placeholder='Выберите разработчика'
                    data={developers
                      .filter(dev => dev.is_active)
                      .map(dev => ({
                        value: dev.id.toString(),
                        label: dev.name,
                      }))}
                    value={input.value}
                    onChange={input.onChange}
                    required
                  />
                )}
              </Field>

              <Field name='project_id'>
                {({ input, meta }: { input: any; meta: any }) => (
                  <Select
                    label='Проект'
                    placeholder='Выберите проект'
                    data={projects
                      .filter(proj => proj.active)
                      .map(proj => ({
                        value: proj.id.toString(),
                        label: proj.name,
                      }))}
                    value={input.value}
                    onChange={input.onChange}
                    error={meta.touched && meta.error}
                    required
                  />
                )}
              </Field>

              <Field name='title'>
                {({ input, meta }: { input: any; meta: any }) => (
                  <TextInput
                    label='Название задачи'
                    value={input.value}
                    onChange={input.onChange}
                    error={meta.touched && meta.error}
                    required
                  />
                )}
              </Field>

              <Field name='description'>
                {({ input }: { input: any }) => (
                  <Textarea
                    label='Описание'
                    value={input.value}
                    onChange={input.onChange}
                  />
                )}
              </Field>

              <Field name='task_link'>
                {({ input }: { input: any }) => (
                  <TextInput
                    label='Ссылка на задачу'
                    value={input.value}
                    onChange={input.onChange}
                    placeholder='https://...'
                  />
                )}
              </Field>

              <Group grow>
                <Field name='size'>
                  {({ input }: { input: any }) => (
                    <SizeField value={input.value} onChange={input.onChange} />
                  )}
                </Field>

                <Field name='quality'>
                  {({ input }: { input: any }) => (
                    <QualityField
                      value={input.value}
                      onChange={input.onChange}
                    />
                  )}
                </Field>
              </Group>

              <Field name='completion_date'>
                {({ input, meta }: { input: any; meta: any }) => (
                  <DateInput
                    label='Дата выполнения'
                    value={input.value}
                    onChange={input.onChange}
                    error={meta.touched && meta.error}
                    required
                    maxDate={new Date()}
                    valueFormat='DD MMMM YYYY'
                  />
                )}
              </Field>

              <Group justify='space-between' mt='md'>
                <Button variant='outline' onClick={onClose}>
                  Отмена
                </Button>
                <Button type='submit' loading={submitting}>
                  {editingWork ? 'Сохранить' : 'Создать'}
                </Button>
              </Group>
            </Stack>
          </form>
        )}
      />
    </Modal>
  );
};

export default WorkModal;
