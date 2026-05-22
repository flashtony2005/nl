import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar, UploadFieldImage } from 'react-infosys';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/article_category/list',
};
export const ArticleCategory = (props: RouteComponentProps<any>) => {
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
        title: 'id',
        dataIndex: 'id',
      },
      {
        title: '父级分类',
        dataIndex: 'fjfl',
      },
      {
        title: '标题',
        dataIndex: 'title',
      },
      {
        title: '内容描述',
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
      {
        title: '图标',
        dataIndex: 'icon',
        render: text => <UploadFieldImage value={text} height={50} />,
      },
      {
        title: '排序编码',
        dataIndex: 'order_number',
        config: { type: 'number' },
      },
      {
        title: '创建日期',
        dataIndex: 'created',
        config: { type: 'date' },
      },
      {
        title: '修改日期',
        dataIndex: 'modified',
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
  }, [columns, defaultConfig, setConfig, location.state]);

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

export default ArticleCategory;
