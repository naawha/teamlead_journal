import React from 'react';
import { Modal, Stack, Button, Textarea, Select, Group } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { Form, Field } from 'react-final-form';
import { Developer, Project, Incident, IncidentForm } from '../types';
import {
  createIncident,
  updateIncident,
  findOrCreateDeveloper,
  fetchIncidents,
} from '../services/api';
import ScaleField from './fields/ScaleField';

interface IncidentModalProps {
  opened: boolean;
  onClose: () => void;
  editingIncident: Incident | null;
  developers: Developer[];
  projects: Project[];
  currentSeasonId: string;
  onIncidentsUpdate: (incidents: Incident[]) => void;
  onError: (error: string) => void;
}

const IncidentModal: React.FC<IncidentModalProps> = ({
  opened,
  onClose,
  editingIncident,
  developers,
  projects,
  currentSeasonId,
  onIncidentsUpdate,
  onError,
}) => {
  const getInitialValues = (): IncidentForm => {
    if (editingIncident) {
      return {
        date: new Date(editingIncident.date),
        developer_id: editingIncident.developer_id.toString(),
        project_id: editingIncident.project_id.toString(),
        season_id: editingIncident.season_id,
        scale: editingIncident.scale,
        description: editingIncident.description,
      };
    }
    return {
      date: new Date(),
      developer_id: '',
      project_id: '',
      season_id: currentSeasonId,
      scale: 'yellow',
      description: '',
    };
  };

  const handleSubmit = async (values: IncidentForm) => {
    console.log('values', values);
    try {
      if (editingIncident) {
        await updateIncident(editingIncident.id, values);
      } else {
        // Найти или создать разработчика
        const developer = await findOrCreateDeveloper(values.developer_id);
        console.log('developer', developer);
        const incidentData = {
          ...values,
          developer_id: developer.id.toString(),
        };
        console.log('incidentData', incidentData);
        await createIncident(incidentData);
      }

      const updated = await fetchIncidents(currentSeasonId);
      onIncidentsUpdate(updated);
      onClose();
    } catch (err) {
      onError(
        `Ошибка ${editingIncident ? 'обновления' : 'создания'} инцидента: ` +
          (err as Error).message
      );
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={editingIncident ? 'Редактировать инцидент' : 'Добавить инцидент'}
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

              <Field name='scale'>
                {({ input }: { input: any }) => (
                  <ScaleField value={input.value} onChange={input.onChange} />
                )}
              </Field>

              <Field name='description'>
                {({ input, meta }: { input: any; meta: any }) => (
                  <Textarea
                    label='Описание инцидента'
                    value={input.value}
                    onChange={input.onChange}
                    error={meta.touched && meta.error}
                    required
                    minRows={3}
                  />
                )}
              </Field>

              <Field name='date'>
                {({ input, meta }: { input: any; meta: any }) => (
                  <DateInput
                    label='Дата инцидента'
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
                  {editingIncident ? 'Сохранить' : 'Создать'}
                </Button>
              </Group>
            </Stack>
          </form>
        )}
      />
    </Modal>
  );
};

export default IncidentModal;
