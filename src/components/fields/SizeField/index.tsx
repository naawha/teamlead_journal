import React from 'react';
import { Select, Group } from '@mantine/core';
import { SIZE_OPTIONS } from '../../../types';
import InfoIcon from '../../common/InfoIcon';

interface SizeFieldProps {
  value: string;
  onChange: (value: string) => void;
}

const SizeField: React.FC<SizeFieldProps> = ({ value, onChange }) => {
  return (
    <Group align='flex-end' gap={4}>
      <Select
        label='Размер'
        data={SIZE_OPTIONS}
        value={value}
        onChange={value => onChange(value as string)}
        required
        style={{ flex: 1 }}
      />
      <InfoIcon
        description='<div style="font-family: system-ui, -apple-system, sans-serif; line-height: 1.6;">
  <h3 style="margin: 0 0 16px 0; color: #2c3e50; font-size: 18px;">Размер задачи</h3>
  <p style="margin: 0 0 16px 0; color: #555;">Определяет сложность и время выполнения:</p>
  <ul style="margin: 0; padding-left: 20px; list-style: none;">
    <li style="margin: 8px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
      <strong>S</strong> - небольшие исправления и фиксы (1-2 часа работы)
    </li>
    <li style="margin: 8px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
      <strong>M</strong> - стандартная задача разработки (до одного рабочего дня)
    </li>
    <li style="margin: 8px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
      <strong>L</strong> - сложная задача, требующая несколько дней работы (2-3 дня)
    </li>
    <li style="margin: 8px 0; padding: 8px 0; border-bottom: 1px solid #eee;">
      <strong>XL</strong> - масштабная задача или новый функционал (5-10 дней)
    </li>
    <li style="margin: 8px 0; padding: 8px 0;">
      <strong>XXL</strong> - крупный проект или полная переработка системы
    </li>
  </ul>
</div>'
      />
    </Group>
  );
};

export default SizeField;
