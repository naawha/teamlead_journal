import React from 'react';
import { ActionIcon, Modal, Text } from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';

interface InfoIconProps {
  description: string;
}

const InfoIcon: React.FC<InfoIconProps> = ({ description }) => {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <ActionIcon
        variant='subtle'
        color='gray'
        size='lg'
        onClick={open}
        style={{
          height: '36px',
          minWidth: '36px',
          marginLeft: '4px',
          marginBottom: '0px',
        }}
      >
        <IconInfoCircle size={18} />
      </ActionIcon>

      <Modal opened={opened} onClose={close} title='Описание' size='md'>
        <div dangerouslySetInnerHTML={{ __html: description }} />
      </Modal>
    </>
  );
};

export default InfoIcon;
