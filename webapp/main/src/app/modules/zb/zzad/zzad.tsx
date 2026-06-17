import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar, UploadFieldImage } from 'react-infosys';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/zzad/list',
};
export const Zzad = (props: RouteComponentProps<any>) => {
  const { setConfig } = useTable(tableConfig);
  const location = useLocation();

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'zzad01',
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
        title: '套餐分类',
        dataIndex: 'zzad02',
        config: { type: 'select', data: { dictionary: 'tcfl' } },
      },
      {
        title: '套餐主题',
        dataIndex: 'zzad03',
      },
      {
        title: '坐标x',
        dataIndex: 'zzad04',
      },
      {
        title: '坐标y',
        dataIndex: 'zzad05',
      },
      {
        title: '地址',
        dataIndex: 'zzad06',
      },
      {
        title: '适合人数',
        dataIndex: 'zzad07',
      },
      {
        title: '时长',
        dataIndex: 'zzad08',
      },
      {
        title: '价格',
        dataIndex: 'zzad09',
        config: { type: 'number' },
      },
      {
        title: '联系电话',
        dataIndex: 'zzad15',
      },
      {
        title: '封面图',
        dataIndex: 'zzad13',
        render: text => <UploadFieldImage value={text} height={50} />,
      },
      {
        title: '状态',
        dataIndex: 'zzad14',
        config: { type: 'state' },
      },
      {
        title: 'ID',
        dataIndex: 'zzad01',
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
        <Table config={tableConfig} columns={columns} rowKey="zzad01" />
      </div>
    </div>
  );
};

export default Zzad;
