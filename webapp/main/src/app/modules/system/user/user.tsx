import React, { createContext, useEffect, useMemo } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider, Modal, message } from 'antd';
import { Button, Row, Col, Badge } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar } from 'react-infosys';
import { randomPassword } from './user-hooks';
import axios from 'axios';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'system/api/user/list',
};

export const User = (props: RouteComponentProps<any>) => {
  const { setConfig } = useTable(tableConfig);
  const location = useLocation();

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'id',
        width: 250,
        render: (id, record) => (
          <Space split={<Divider type="vertical" />}>
            <Link className="link-detail" to={`${props.match.url}/${id}/detail`}>
              查看
            </Link>
            {record.login === 'admin' ? null : (
              <>
                <Link className="link-edit" to={`${props.match.url}/${id}/edit`}>
                  修改
                </Link>
                <Link className="link-delete" to={`${props.match.url}/${id}/delete`}>
                  删除
                </Link>
                <a href="javascript:void(0)" onClick={() => resetPassword(id)}>
                  重置密码
                </a>
              </>
            )}
          </Space>
        ),
      },
      {
        title: '姓名',
        dataIndex: 'last_name',
      },
      {
        title: '单位',
        dataIndex: 'enterprise',
        config: { type: 'select', data: { url: 'system/api/enterprise/dictionary' } },
      },
      {
        title: '权限',
        dataIndex: 'authority_description',
        render: (text, record) =>
          text
            ? text.split(',').map((authority, j) => (
                <span key={`user-auth-${record.id}-${j}`} style={{ paddingRight: 3 }}>
                  <Badge color="info">{authority}</Badge>
                </span>
              ))
            : null,
      },
      {
        title: '登录名',
        dataIndex: 'login',
      },
      {
        title: '电子邮箱',
        dataIndex: 'email',
      },
      {
        title: '状态',
        dataIndex: 'activated',
        config: { type: 'state' },
      },
      {
        title: '语言',
        dataIndex: 'lang_key',
      },
      {
        title: '重置时间',
        dataIndex: 'reset_date',
        config: { type: 'date' },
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

  const resetPassword = id => {
    const password = randomPassword();
    Modal.confirm({
      title: (
        <div>
          该用户密码将重置为【<span style={{ color: 'blue' }}>{password}</span>】，确定继续吗
        </div>
      ),
      onOk() {
        axios.post(`system/api/user/reset/${id}/${password}`).then(() => message.success('重置密码成功'));
      },
    });
  };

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

export default User;
