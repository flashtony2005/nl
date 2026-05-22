import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { DeleteDialog,useTable } from 'react-infosys';
import { tableConfig } from './zzah';
import useZzah from './zzah-hooks';

export const ZzahDeleteDialog = (props: RouteComponentProps<any>) => {

  const { reload } = useTable(tableConfig);
  const {remove, onDialogClose} = useZzah();

  const deleteMethod = async ()=>{
    await remove();
    reload();
  };

  return <DeleteDialog deleteMethod={deleteMethod} onClose={onDialogClose} />
};

export default ZzahDeleteDialog;
