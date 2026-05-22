import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { DeleteDialog,useTable } from 'react-infosys';
import { tableConfig } from './zzaa';
import useZzaa from './zzaa-hooks';

export const ZzaaDeleteDialog = (props: RouteComponentProps<any>) => {

  const { reload } = useTable(tableConfig);
  const {remove, onDialogClose} = useZzaa();

  const deleteMethod = async ()=>{
    await remove();
    reload();
  };

  return <DeleteDialog deleteMethod={deleteMethod} onClose={onDialogClose} />
};

export default ZzaaDeleteDialog;
