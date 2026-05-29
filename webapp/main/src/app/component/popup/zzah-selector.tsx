import React, { createContext, useEffect, useMemo, useReducer, useState } from 'react';
import { Row, Col } from 'reactstrap';
import { Table, TableConfig, TableToolBar, useTable, PopupComponent, tableReducer, UploadFieldImage } from 'react-infosys';
import lodash from 'lodash';
import { Typography } from 'antd';

const { Paragraph } = Typography;
export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/zzah/list',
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
        setSelectedRowKeys(JSON.parse(props.value).map(d => d.zzah01));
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
        title: '标题',
        dataIndex: 'zzah02',
      },
      {
        title: '地址 ',
        dataIndex: 'zzah05',
      },
      {
        title: '电话 ',
        dataIndex: 'zzah13',
      },
      {
        title: '图片',
        dataIndex: 'zzah11',
        render: text => <UploadFieldImage value={text} height={50} />,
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
        <Table config={tableConfig} columns={columns} rowKey="zzah01" rowSelection={rowSelection} size="small" />
      </div>
    </div>
  );
};

export const ZzahSelector = (props: SelectorProps) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <SelectorPage {...props} />
    </tableConfig.Provider>
  );
};

export default ZzahSelector;
