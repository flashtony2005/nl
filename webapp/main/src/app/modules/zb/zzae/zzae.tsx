import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar, UploadFieldImage } from 'react-infosys';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/zzae/list',
};
export const Zzae = (props: RouteComponentProps<any>) => {
  const { setConfig } = useTable(tableConfig);
  const location = useLocation();

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'zzae01',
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
        title: '运动类型',
        dataIndex: 'zzae02',
        config: { type: 'select', data: { dictionary: 'ydlx' } },
      },
      {
        title: '标题',
        dataIndex: 'zzae03',
      },
      {
        title: '内容',
        dataIndex: 'zzae04',
      },
      {
        title: '坐标x',
        dataIndex: 'zzae05',
      },
      {
        title: '坐标y',
        dataIndex: 'zzae06',
      },
      {
        title: '地址',
        dataIndex: 'zzae07',
      },
      {
        title: '时间',
        dataIndex: 'zzae08',
        config: { type: 'date' },
      },
      {
        title: '人数',
        dataIndex: 'zzae09',
      },
      {
        title: '运动水平',
        dataIndex: 'zzae10',
      },
      /*{
        title: '注意事项',
        dataIndex: 'zzae11',
      },*/
      {
        title: '封面图',
        dataIndex: 'zzae12',
        render: text => <UploadFieldImage value={text} height={50} />,
      },
      {
        title: '状态',
        dataIndex: 'zzae13',
        config: { type: 'state' },
      },
      {
        title: 'ID',
        dataIndex: 'zzae01',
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
        <Table config={tableConfig} columns={columns} rowKey="zzae01" />
      </div>
    </div>
  );
};

export default Zzae;
