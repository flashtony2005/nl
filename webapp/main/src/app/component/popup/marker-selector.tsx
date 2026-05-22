import React, { createContext, useEffect, useMemo, useReducer, useState } from 'react';
import { Row, Col } from 'reactstrap';
import { Table, TableConfig, TableToolBar, useTable, PopupComponent, tableReducer } from 'react-infosys';
import lodash from 'lodash';
import { Typography } from 'antd';

const { Paragraph } = Typography;
export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/marker/list',
  size: 1000,
};

interface SelectorProps extends PopupComponent {
  returnRecord?: boolean;
}

const SelectorPage = (props: SelectorProps) => {
  const { setConfig } = useTable(tableConfig);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  useEffect(() => {
    setConfig({
      ...defaultConfig,
      columns,
      defaultColumns: columns,
      allColumns: columns,
    });
  }, []);

  useEffect(() => {
    if (props.value) {
      if (props.returnRecord) {
        setSelectedRowKeys(JSON.parse(props.value).map(d => d.id));
      } else {
        setSelectedRowKeys(JSON.parse(props.value));
      }
    } else {
      setSelectedRowKeys([]);
    }
  }, [props.value]);

  const columns = useMemo(
    () => [
      {
        title: '名称',
        dataIndex: 'name',
      },
      {
        title: '英文名称 ',
        dataIndex: 'name_en',
      },
      {
        title: '注解',
        dataIndex: 'desc',
        render: text => <Paragraph ellipsis={{ rows: 3, expandable: false }}>{text}</Paragraph>,
      },
    ],
    []
  );

  const onSelect = (keys, rows) => {
    if (!lodash.isEmpty(keys)) {
      if (props.returnRecord) props.onChange(JSON.stringify(rows));
      else props.onChange(JSON.stringify(keys));
    } else {
      props.onChange(null);
    }
  };

  const rowSelection = {
    type: 'checkbox',
    selectedRowKeys,
    onChange(keys, rows) {
      setSelectedRowKeys(keys);
      if (!lodash.isEmpty(keys)) {
        if (props.returnRecord) {
          props.onChange(JSON.stringify(rows));
        } else {
          props.onChange(JSON.stringify(keys));
        }
      } else {
        props.onChange(null);
      }
    },
  };

  return (
    <div>
      <Row className="action-bar">
        <Col>
          <TableToolBar config={tableConfig} />
        </Col>
      </Row>
      <div>
        <Table config={tableConfig} columns={columns} rowKey="id" rowSelection={rowSelection} size="small" />
      </div>
    </div>
  );
};

export const MarkerSelector = (props: SelectorProps) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <SelectorPage {...props} />
    </tableConfig.Provider>
  );
};

export default MarkerSelector;
