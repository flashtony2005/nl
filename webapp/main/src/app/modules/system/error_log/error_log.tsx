import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar } from 'react-infosys';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'system/api/error_log/list',
};
export const ErrorLog = (props: RouteComponentProps<any>) => {
  const { setConfig } = useTable(tableConfig);
  const location = useLocation();

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'id',
        width: 50,
        render: id => (
          <Space split={<Divider type="vertical" />}>
            <Link className="link-detail" to={`${props.match.url}/${id}/detail`}>
              查看
            </Link>
          </Space>
        ),
      },
      {
        title: '时间',
        dataIndex: 'create_time',
        config: { type: 'date', data: { format: 'YYYY-MM-DD HH:mm:ss' } },
      },
      {
        title: '模块',
        dataIndex: 'service',
      },
      {
        title: '信息',
        dataIndex: 'message',
      },
      {
        title: '原因',
        dataIndex: 'cause',
      },
      {
        title: '类',
        dataIndex: 'clazz',
      },
      {
        title: '方法',
        dataIndex: 'method',
      },
      {
        title: '参数',
        dataIndex: 'arguments',
      },
      {
        title: '栈',
        dataIndex: 'stack',
      },
    ],
    [props.match.url]
  );

  useEffect(() => {
    if (location.state && (location.state as any).reset) {
      setConfig({
        ...defaultConfig,
        columns,
        defaultColumns: columns,
        allColumns: columns,
      });
    }
  }, [columns, setConfig, location.state]);

  return (
    <div className="d-flex flex-column full-content">
      <Row className="action-bar">
        <Col>&nbsp;</Col>
        <Col>
          <TableToolBar config={tableConfig} />
        </Col>
      </Row>
      <div className="flex-grow-1 full-content-table">
        <Table config={tableConfig} columns={columns} rowKey="id" />
      </div>
    </div>
  );
};

export default ErrorLog;
