import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { DeleteDialog, useTable } from 'react-infosys';
import { tableConfig } from './subsystem';
import useSubsystem from './subsystem-hooks';

export const SubsystemDeleteDialog = (props: RouteComponentProps<any>) => {
  const { reload } = useTable(tableConfig);
  const { remove, onDialogClose } = useSubsystem();

  const deleteMethod = async () => {
    await remove();
    reload();
  };

  return <DeleteDialog deleteMethod={deleteMethod} onClose={onDialogClose} />;
};

export default SubsystemDeleteDialog;
