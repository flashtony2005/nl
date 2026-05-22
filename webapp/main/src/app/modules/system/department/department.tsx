import React, { createContext, useEffect, useMemo } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar } from 'react-infosys';
import { department_type } from './department-hooks';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'system/api/department/list',
};
export const Department = (props: RouteComponentProps<any>) => {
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
        title: '部门名称',
        dataIndex: 'name',
        render(text, record) {
          if (record.parent_department) {
            return <span>&nbsp;&nbsp;└&nbsp;{text}</span>;
          } else {
            return text;
          }
        },
      },
      {
        title: '部门简称',
        dataIndex: 'short_name',
      },
      {
        title: '所属企业',
        dataIndex: 'enterprise',
        config: { type: 'select', data: { url: 'system/api/enterprise/dictionary', cache: false } },
      },
      {
        title: '部门类型',
        dataIndex: 'type',
        config: { type: 'select', data: { dictionary: department_type } },
      },
      {
        title: '上级部门',
        dataIndex: 'parent_department',
        config: { type: 'select', data: { url: 'system/api/department/dictionary', cache: false } },
      },
      {
        title: '负责人',
        dataIndex: 'leader',
      },
      {
        title: '联系电话',
        dataIndex: 'contact',
      },
      {
        title: '状态',
        dataIndex: 'state',
        config: { type: 'state' },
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

export default Department;
