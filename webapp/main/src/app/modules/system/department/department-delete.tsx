import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { DeleteDialog, useTable } from 'react-infosys';
import { tableConfig } from './department';
import useDepartment from './department-hooks';

export const DepartmentDeleteDialog = (props: RouteComponentProps<any>) => {
  const { reload } = useTable(tableConfig);
  const { remove, onDialogClose } = useDepartment();

  const deleteMethod = async () => {
    await remove();
    reload();
  };

  return <DeleteDialog deleteMethod={deleteMethod} onClose={onDialogClose} />;
};

export default DepartmentDeleteDialog;
