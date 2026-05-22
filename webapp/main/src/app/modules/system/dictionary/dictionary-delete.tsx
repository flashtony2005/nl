import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { DeleteDialog, useTable } from 'react-infosys';
import { tableConfig } from './dictionary';
import useDictionary from './dictionary-hooks';

export const DictionaryDeleteDialog = (props: RouteComponentProps<any>) => {
  const { reload } = useTable(tableConfig);
  const { remove, onDialogClose } = useDictionary();

  const deleteMethod = async () => {
    await remove();
    reload();
  };

  return <DeleteDialog deleteMethod={deleteMethod} onClose={onDialogClose} />;
};

export default DictionaryDeleteDialog;
