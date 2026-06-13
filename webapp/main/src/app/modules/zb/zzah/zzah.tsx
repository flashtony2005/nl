import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar, UploadFieldImage } from 'react-infosys';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/zzah/list',
};
export const Zzah = (props: RouteComponentProps<any>) => {
  const { setConfig } = useTable(tableConfig);
  const location = useLocation();

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'zzah01',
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
        title: '标题',
        dataIndex: 'zzah02',
      },
      {
        title: '类型',
        dataIndex: 'zzah14',
        config: { type: 'select', data: { dictionary: 'zzah_zzah14' } },
      },
      {
        title: '坐标x',
        dataIndex: 'zzah03',
      },
      {
        title: '坐标y',
        dataIndex: 'zzah04',
      },
      {
        title: '地址',
        dataIndex: 'zzah05',
      },
      {
        title: '联系电话',
        dataIndex: 'zzah13',
      },
      {
        title: '内容',
        dataIndex: 'zzah06',
        ellipsis: true,
      },
      {
        title: '开放时间',
        dataIndex: 'zzah07',
      },
      /*{
        title: '场地介绍',
        dataIndex: 'zzah08',
      },
      {
        title: '收费标准',
        dataIndex: 'zzah09',
      },
      {
        title: '注意事项',
        dataIndex: 'zzah10',
      },*/
      {
        title: '封面图',
        dataIndex: 'zzah11',
        render: text => <UploadFieldImage value={text} height={50} />,
      },
      {
        title: '状态',
        dataIndex: 'zzah12',
        config: { type: 'state' },
      },
      {
        title: 'ID',
        dataIndex: 'zzah01',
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
        <Table config={tableConfig} columns={columns} rowKey="zzah01" />
      </div>
    </div>
  );
};

export default Zzah;
