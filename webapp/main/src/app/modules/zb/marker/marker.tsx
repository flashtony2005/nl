import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider, Typography } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar, UploadFieldImage, StateText } from 'react-infosys';

const { Paragraph, Text } = Typography;
export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/marker/list',
};
export const Marker = (props: RouteComponentProps<any>) => {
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
      /*{
      title: '管理员id',
      dataIndex: 'admin_id',
      config: {type: 'number'},
    },*/
      {
        title: 'id',
        dataIndex: 'id',
      },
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
        dataIndex: 'desc_cn',
        render: text => <Paragraph ellipsis={{ rows: 3, expandable: false }}>{text}</Paragraph>,
      },
      {
        title: '英文注解 ',
        dataIndex: 'desc_en',
        render: text => <Paragraph ellipsis={{ rows: 3, expandable: false }}>{text}</Paragraph>,
      },
      {
        title: '频道',
        dataIndex: 'channel_name',
      },
      {
        title: '序列',
        dataIndex: 'order_num',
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
        title: '标签',
        dataIndex: 'tag',
      },
      {
        title: '纬度',
        dataIndex: 'lat',
        config: { type: 'number' },
      },
      {
        title: '经度',
        dataIndex: 'lng',
        config: { type: 'number' },
      },
      {
        title: '开放时间',
        dataIndex: 'open_time',
      },
      {
        title: '电话',
        dataIndex: 'phone',
      },
      {
        title: '地址',
        dataIndex: 'address',
      },
      {
        title: '中文讲解',
        dataIndex: 'explain_cn',
      },
      {
        title: '英文讲解',
        dataIndex: 'explain_en',
      },
      {
        title: '是否外link',
        dataIndex: 'is_out_link',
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
        render: text => <StateText value={text === '1' ? true : false} />,
      },
      /*{
      title: '是否删除',
      dataIndex: 'is_del',
    },
    {
      title: '时间',
      dataIndex: 'create_time',
    },
    {
      title: '状态',
      dataIndex: 'status',
    },
    {
      title: '能否打卡',
      dataIndex: 'can_daka',
    },
    {
      title: '频道',
      dataIndex: 'channel_name',
    },
    {
      title: '频道图示',
      dataIndex: 'channel_photo',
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

export default Marker;
