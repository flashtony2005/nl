import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar } from 'react-infosys';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'system/api/application/list',
};
export const Application = (props: RouteComponentProps<any>) => {
  const { setConfig } = useTable(tableConfig);
  const location = useLocation();

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'id',
        render: id => (
          <Space split={<Divider type="vertical" />}>
            <Link className="link-detail" to={`${props.match.url}/${id}/detail`}>
              查看
            </Link>
            <Link className="link-edit" to={`${props.match.url}/${id}/edit`}>
              修改
            </Link>
            <Link className="link-delete" to={`${props.match.url}/${id}/delete`}>
              删除
            </Link>
          </Space>
        ),
      },
      {
        title: '名称',
        dataIndex: 'name',
      },
      {
        title: 'client id',
        dataIndex: 'client_id',
      },
      {
        title: 'client secret',
        dataIndex: 'client_secret',
      },
      {
        title: 'authorized grant types',
        dataIndex: 'grant_types',
      },
      {
        title: 'scope',
        dataIndex: 'scope',
      },
      {
        title: 'access token validity seconds',
        dataIndex: 'access_token_validity_seconds',
        config: { type: 'number' },
      },
      {
        title: 'refresh token validity seconds',
        dataIndex: 'refresh_token_validity_seconds',
        config: { type: 'number' },
      },
      {
        title: 'redirect uri',
        dataIndex: 'redirect_uri',
      },
      {
        title: 'authorities',
        dataIndex: 'authorities',
      },
      {
        title: 'auto approve',
        dataIndex: 'auto_approve',
        config: { type: 'state', data: { text: { stateTrue: 'true', stateFalse: 'false' } } },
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

  const onCreate = () => props.history.push(`${props.match.url}/new`);

  return (
    <div className="d-flex flex-column full-content">
      <Row className="action-bar">
        <Col>
          <Button color="primary" onClick={onCreate}>
            新增
          </Button>
        </Col>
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

export default Application;
