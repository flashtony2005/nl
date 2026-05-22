import React, { createContext, useEffect, useMemo, useReducer, useState } from 'react';
import { Row, Col } from 'reactstrap';
import { Table, TableConfig, TableToolBar, useTable, PopupComponent, tableReducer, UploadFieldImage } from 'react-infosys';
import lodash, { isEmpty } from 'lodash';
import { get } from 'app/modules/zb/channel/channel-hooks';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/channel/list',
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
      title: '名称',
      dataIndex: 'name',
    },
    {
      title: '英文名称',
      dataIndex: 'name_en',
    },
    {
      title: '图片',
      dataIndex: 'photo',
      render: text => <UploadFieldImage value={text} height={50} />,
    },
    {
      title: '序列',
      dataIndex: 'order_num',
      config: { type: 'number' },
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

export const ChannelSelector = (props: SelectorProps) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <SelectorPage {...props} />
    </tableConfig.Provider>
  );
};

export const ChannelSelectorText = (props: { value?: any }) => {
  const [name, setName] = useState('');
  useEffect(() => {
    if (props.value) {
      get(props.value).then(res => setName(res.data.name));
    }
  }, [props.value]);
  return <span>{name}</span>;
};

export default ChannelSelector;
