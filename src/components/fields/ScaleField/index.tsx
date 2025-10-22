import React from 'react';
import { Select, Group } from '@mantine/core';
import { SCALE_OPTIONS } from '../../../types';
import ColorIndicator from '../../common/ColorIndicator';
import InfoIcon from '../../common/InfoIcon';

interface ScaleFieldProps {
  value: string;
  onChange: (value: string) => void;
}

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

const ScaleField: React.FC<ScaleFieldProps> = ({ value, onChange }) => {
  const selectedOption = SCALE_OPTIONS.find(option => option.value === value);

  return (
    <Group align='flex-end' gap={4}>
      <Select
        label='Масштаб'
        data={SCALE_OPTIONS}
        value={value}
        onChange={value => onChange(value as string)}
        leftSection={
          selectedOption && <ColorIndicator color={getScaleColor(value)} />
        }
        renderOption={({ option, checked }) => (
          <Group gap='xs'>
            <ColorIndicator color={getScaleColor(option.value)} />
            <span style={{ fontWeight: checked ? 'bold' : 'normal' }}>
              {option.label}
            </span>
          </Group>
        )}
        required
        style={{ flex: 1 }}
      />
      <InfoIcon
        description='<div style="font-family: system-ui, -apple-system, sans-serif; line-height: 1.6;">
  <h3 style="margin: 0 0 16px 0; color: #2c3e50; font-size: 18px;">Масштаб инцидента</h3>
  <p style="margin: 0 0 16px 0; color: #555;">Определяет влияние на работу системы и пользователей:</p>
  <ul style="margin: 0; padding-left: 20px; list-style: none;">
    <li style="margin: 8px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
      <strong>Незначительный</strong> - косметические проблемы и мелкие недочеты, не влияющие на основную функциональность системы
    </li>
    <li style="margin: 8px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
      <strong>Средний</strong> - проблемы, вызывающие неудобства для пользователей, но не блокирующие основную работу
    </li>
    <li style="margin: 8px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
      <strong>Серьезный</strong> - значительные сбои, существенно ограничивающие возможности системы или пользователей
    </li>
    <li style="margin: 8px 0; padding: 8px 0;">
      <strong>Критический</strong> - полная недоступность системы или потеря критически важных данных
    </li>
  </ul>
  <div style="margin-top: 16px; padding: 12px; background: #fff3cd; border-left: 4px solid #ffc107; border-radius: 4px;">
    <p style="margin: 0; color: #856404; font-size: 14px;">
      <strong>Повышение масштаба:</strong> Если в проекте нет тестировщиков, код-ревью или допущены грубые нарушения процессов — масштаб инцидента увеличивается на один уровень.
    </p>
  </div>
</div>'
      />
    </Group>
  );
};

export default ScaleField;
