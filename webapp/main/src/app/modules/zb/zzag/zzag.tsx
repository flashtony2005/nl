import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar, UploadFieldImage } from 'react-infosys';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/zzag/list',
};
export const Zzag = (props: RouteComponentProps<any>) => {
  const { setConfig } = useTable(tableConfig);
  const location = useLocation();

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'zzag01',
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
        title: '标题名称',
        dataIndex: 'zzag02',
      },
      {
        title: '坐标x',
        dataIndex: 'zzag03',
      },
      {
        title: '坐标y',
        dataIndex: 'zzag04',
      },
      {
        title: '地址',
        dataIndex: 'zzag05',
      },
      {
        title: '活动开始日期',
        dataIndex: 'zzag06',
        config: { type: 'date' },
      },
      {
        title: '活动结束日期',
        dataIndex: 'zzag07',
        config: { type: 'date' },
      },
      /*{
        title: '详情介绍',
        dataIndex: 'zzag08',
      },
      {
        title: '成绩查询',
        dataIndex: 'zzag09',
      },
      {
        title: '往期精彩',
        dataIndex: 'zzag10',
      },*/
      {
        title: '封面图',
        dataIndex: 'zzag11',
        render: text => <UploadFieldImage value={text} height={50} />,
      },
      {
        title: '状态',
        dataIndex: 'zzag12',
        config: { type: 'state' },
      },
      {
        title: 'ID',
        dataIndex: 'zzag01',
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
        <Table config={tableConfig} columns={columns} rowKey="zzag01" />
      </div>
    </div>
  );
};

export default Zzag;
