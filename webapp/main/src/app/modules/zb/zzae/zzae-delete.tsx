import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { DeleteDialog,useTable } from 'react-infosys';
import { tableConfig } from './zzae';
import useZzae from './zzae-hooks';

export const ZzaeDeleteDialog = (props: RouteComponentProps<any>) => {

  const { reload } = useTable(tableConfig);
  const {remove, onDialogClose} = useZzae();

  const deleteMethod = async ()=>{
    await remove();
    reload();
  };

  return <DeleteDialog deleteMethod={deleteMethod} onClose={onDialogClose} />
};

export default ZzaeDeleteDialog;
