import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { DeleteDialog,useTable } from 'react-infosys';
import { tableConfig } from './zzad';
import useZzad from './zzad-hooks';

export const ZzadDeleteDialog = (props: RouteComponentProps<any>) => {

  const { reload } = useTable(tableConfig);
  const {remove, onDialogClose} = useZzad();

  const deleteMethod = async ()=>{
    await remove();
    reload();
  };

  return <DeleteDialog deleteMethod={deleteMethod} onClose={onDialogClose} />
};

export default ZzadDeleteDialog;
