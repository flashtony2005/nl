import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { DeleteDialog, useTable } from 'react-infosys';
import { tableConfig } from './zzak';
import useZzak from './zzak-hooks';

export const ZzakDeleteDialog = (props: RouteComponentProps<any>) => {
  const { reload } = useTable(tableConfig);
  const { remove, onDialogClose } = useZzak();

  const deleteMethod = async () => {
    await remove();
    reload();
  };

  return <DeleteDialog deleteMethod={deleteMethod} onClose={onDialogClose} />;
};

export default ZzakDeleteDialog;
