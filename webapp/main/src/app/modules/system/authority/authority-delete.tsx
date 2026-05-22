import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { DeleteDialog, useTable } from 'react-infosys';
import { tableConfig } from './authority';
import useAuthority from './authority-hooks';

export const AuthorityDeleteDialog = (props: RouteComponentProps<any>) => {
  const { reload } = useTable(tableConfig);
  const { remove, onDialogClose } = useAuthority();

  const deleteMethod = async () => {
    await remove();
    reload();
  };

  return <DeleteDialog deleteMethod={deleteMethod} onClose={onDialogClose} />;
};

export default AuthorityDeleteDialog;
