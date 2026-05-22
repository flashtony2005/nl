import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { DeleteDialog,useTable } from 'react-infosys';
import { tableConfig } from './zzac';
import useZzac from './zzac-hooks';

export const ZzacDeleteDialog = (props: RouteComponentProps<any>) => {

  const { reload } = useTable(tableConfig);
  const {remove, onDialogClose} = useZzac();

  const deleteMethod = async ()=>{
    await remove();
    reload();
  };

  return <DeleteDialog deleteMethod={deleteMethod} onClose={onDialogClose} />
};

export default ZzacDeleteDialog;
