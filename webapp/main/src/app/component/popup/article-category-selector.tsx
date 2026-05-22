import React, { createContext, useEffect, useMemo, useReducer, useState } from 'react';
import { Row, Col } from 'reactstrap';
import { Table, TableConfig, TableToolBar, useTable, PopupComponent, tableReducer } from 'react-infosys';
import lodash, { isEmpty } from 'lodash';
import { get } from 'app/modules/zb/article_category/article_category-hooks';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/article_category/list',
};

interface SelectorProps extends PopupComponent {
  returnRecord?: boolean;
}

const SelectorPage = (props: SelectorProps) => {
  const { setConfig } = useTable(tableConfig);

  useEffect(() => {
    setConfig({
      ...defaultConfig,
      columns,
      defaultColumns: columns,
      allColumns: columns,
    });
  }, []);

  const columns = [
    {
      title: '标题',
      dataIndex: 'title',
    },
    {
      title: '内容描述 ',
      dataIndex: 'content',
    },
    {
      title: '摘要',
      dataIndex: 'summary',
    },
    {
      title: '类型',
      dataIndex: 'type',
      config: { type: 'select', data: { dictionary: 'lx' } },
    },
  ];

  const onSelect = (keys, rows) => {
    if (!lodash.isEmpty(keys)) {
      if (props.returnRecord) props.onChange(rows[0]);
      else props.onChange(keys[0]);
    } else {
      props.onChange(null);
    }
  };
  const onRow = record => {
    return {
      onDoubleClick(event) {
        onSelect([record.id], [record]);
        props.handleOk(record.id);
        if (props.returnRecord) props.handleOk(record);
        else props.onChange(record.id);
      },
    };
  };

  return (
    <div>
      <Row className="action-bar">
        <Col>
          <TableToolBar config={tableConfig} />
        </Col>
      </Row>
      <div>
        <Table config={tableConfig} columns={columns} rowKey="id" selection="radio" onSelect={onSelect} onRow={onRow} size="small" />
      </div>
    </div>
  );
};

export const ArticleCategorySelector = (props: SelectorProps) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <SelectorPage {...props} />
    </tableConfig.Provider>
  );
};

export const ArticleCategorySelectorText = (props: { value?: any }) => {
  const [name, setName] = useState('');
  useEffect(() => {
    if (props.value) {
      get(props.value).then(res => setName(res.data.title));
    }
  }, [props.value]);
  return <span>{name}</span>;
};

export default ArticleCategorySelector;
