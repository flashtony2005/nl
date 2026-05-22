import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider, Typography } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar, UploadFieldImage, StateText } from 'react-infosys';

const { Paragraph, Text } = Typography;
export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/router/list',
};
export const Router = (props: RouteComponentProps<any>) => {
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
        title: '名称',
        dataIndex: 'name',
      },
      {
        title: '注解',
        dataIndex: 'desc_cn',
        render: text => <Paragraph ellipsis={{ rows: 3, expandable: false }}>{text}</Paragraph>,
      },
      /*{
        title: '英文注解 ',
        dataIndex: 'desc_en',
        render: text => <Paragraph ellipsis={{ rows: 3, expandable: false }}>{text}</Paragraph>,
      },*/
      {
        title: '英文名称',
        dataIndex: 'name_en',
      },
      {
        title: '序列',
        dataIndex: 'order_num',
        config: { type: 'number' },
      },
      {
        title: '图片',
        dataIndex: 'photo',
        render: text => <UploadFieldImage value={text} height={50} />,
      },
      {
        title: '图片',
        dataIndex: 'photo_list',
        render: text => <UploadFieldImage value={text} height={50} />,
      },
      {
        title: '时长',
        dataIndex: 'time_long',
      },
      {
        title: '距离',
        dataIndex: 'distance',
      },
      {
        title: '是否外link',
        dataIndex: 'is_out_link',
        config: { type: 'number' },
      },
      {
        title: 'link',
        dataIndex: 'out_link',
      },
      {
        title: '内容',
        dataIndex: 'content',
      },
      {
        title: '状态',
        dataIndex: 'status',
        render: text => <StateText value={text === 1 ? true : false} />,
      },
      /*{
      title: '状态',
      dataIndex: 'status',
      config: {type: 'number'},
    },
    {
      title: '是否删除',
      dataIndex: 'is_del',
      config: {type: 'number'},
    },
    {
      title: '时间',
      dataIndex: 'create_time',
    },
    {
      title: '标示',
      dataIndex: 'marker_list',
    },
    {
      title: '线路',
      dataIndex: 'polyline',
    },*/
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

export default Router;
