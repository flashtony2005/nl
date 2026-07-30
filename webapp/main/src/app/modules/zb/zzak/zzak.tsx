import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar, UploadFieldImage } from 'react-infosys';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/zzak/list',
};
export const Zzak = (props: RouteComponentProps<any>) => {
  const { setConfig } = useTable(tableConfig);
  const location = useLocation();

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'zzak01',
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
        title: '类型',
        dataIndex: 'zzak02',
        config: { type: 'select', data: { dictionary: 'jxlx' } },
      },
      {
        title: '标题',
        dataIndex: 'zzak06',
      },
      {
        title: '相关介绍',
        dataIndex: 'zzak03',
        ellipsis: true,
      },
      {
        title: '视频号feed-token',
        dataIndex: 'zzak07',
      },
      {
        title: '排序',
        dataIndex: 'zzak09',
      },
      /*{
        title: '详情介绍',
        dataIndex: 'zzak04',
      },
      {
        title: '封面图',
        dataIndex: 'zzak05',
        render: text => <UploadFieldImage value={text} height={50} />,
      },*/
      {
        title: '状态',
        dataIndex: 'zzak08',
        config: { type: 'state' },
      },
      {
        title: 'ID',
        dataIndex: 'zzak01',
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
        <Table config={tableConfig} columns={columns} rowKey="zzak01" />
      </div>
    </div>
  );
};

export default Zzak;
