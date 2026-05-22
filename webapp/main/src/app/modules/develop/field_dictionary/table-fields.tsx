import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { UpdateDialog, ListInput, DictionarySelecter, useQuery } from 'react-infosys';
import { getFieldsByTable, saveAll } from './api';
import { getFields } from 'app/modules/develop/gencode/api';

const columns = [
  {
    title: '表名',
    dataIndex: 'tableName',
    input: text => <span>{text}</span>,
  },
  {
    title: '字段名',
    dataIndex: 'fieldName',
    input: text => <span>{text}</span>,
  },
  {
    title: '备注',
    dataIndex: 'name',
  },
  {
    title: '数据字典目录',
    dataIndex: 'dictionaryCatalog',
    input: text => <DictionarySelecter url="dev/api/field_dictionary/dictionary-catalog" value={text} emptyOption />,
  },
  {
    title: '数据字典url',
    dataIndex: 'url',
  },
  {
    title: '数据字典数据',
    dataIndex: 'data',
  },
];

export const TableFieldsUpdateDialog = (props: RouteComponentProps<any>) => {
  const listInput = useRef<any>();
  const [datasource, setDatasource] = useState<any[]>([]);
  const query = useQuery();

  const init = async () => {
    const { table } = props.match.params;
    const allFields = (await getFields(table)).data;
    const setFields = (await getFieldsByTable(table)).data;
    setDatasource(
      allFields.map(field => {
        const setField = setFields.filter(f => f.fieldName === field.Field);
        if (setField.length > 0) {
          return setField[0];
        } else {
          return {
            tableName: table,
            fieldName: field.Field,
            name: field.Comment,
          };
        }
      })
    );
  };

  useEffect(() => {
    init();
  }, []);

  const saveMethod = async () => {
    try {
      if (listInput.current.validate()) {
        const values = listInput.current.getData();
        await saveAll(values);
        onDialogClose();
        return true;
      }
    } catch (e) {
      return false;
    }
    return false;
  };

  const onDialogClose = () => {
    const from = query.get('from');
    props.history.push(from ? from : '/modules/develop/field-dictionary');
  };

  return (
    <UpdateDialog title="表字段数据字典配置" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <ListInput columns={columns} value={datasource} canDelete={false} canAdd={false} ref={listInput} />
      </div>
    </UpdateDialog>
  );
};

export default TableFieldsUpdateDialog;
