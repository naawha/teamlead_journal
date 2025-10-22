import React from 'react';
import { Select, Group } from '@mantine/core';
import { QUALITY_OPTIONS } from '../../../types';
import ColorIndicator from '../../common/ColorIndicator';
import InfoIcon from '../../common/InfoIcon';

interface QualityFieldProps {
  value: string;
  onChange: (value: string) => void;
}

const QualityField: React.FC<QualityFieldProps> = ({ value, onChange }) => {
  const selectedOption = QUALITY_OPTIONS.find(option => option.value === value);

  return (
    <Group align='flex-end' gap={4}>
      <Select
        label='Качество'
        data={QUALITY_OPTIONS}
        value={value}
        onChange={value => onChange(value as string)}
        leftSection={
          selectedOption && (
            <ColorIndicator color={selectedOption.value as any} />
          )
        }
        renderOption={({ option, checked }) => (
          <Group gap='xs'>
            <ColorIndicator color={option.value as any} />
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
  <h3 style="margin: 0 0 16px 0; color: #2c3e50; font-size: 18px;">Качество результата</h3>
  <p style="margin: 0 0 16px 0; color: #555;">Оценивает техническое качество выполненной работы:</p>
  <ul style="margin: 0; padding-left: 20px; list-style: none;">
    <li style="margin: 8px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
      <strong>Бриллиантовый</strong> - исключительное качество кода, образцовое исполнение с полной документацией и следованием лучшим практикам
    </li>
    <li style="margin: 8px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
      <strong>Золотой</strong> - качественный код, соответствующий профессиональным стандартам разработки
    </li>
    <li style="margin: 8px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
      <strong>Серебряный</strong> - приемлемый код с незначительными недостатками, не требующий немедленного улучшения
    </li>
    <li style="margin: 8px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
      <strong>Бронза</strong> - код ниже ожидаемого уровня, нуждается в доработке в рамках следующего цикла рефакторинга
    </li>
    <li style="margin: 8px 0; padding: 8px 0;">
      <strong>Коричневый</strong> - неудовлетворительный код, требующий полной переработки
    </li>
  </ul>
</div>'
      />
    </Group>
  );
};

export default QualityField;
