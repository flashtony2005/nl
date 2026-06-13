import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar, UploadFieldImage } from 'react-infosys';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/zzab/list',
};
export const Zzab = (props: RouteComponentProps<any>) => {
  const { setConfig } = useTable(tableConfig);
  const location = useLocation();

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'zzab01',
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
        dataIndex: 'zzab02',
        config: { type: 'select', data: { dictionary: 'kcyylx' } },
      },
      {
        title: '课程类别',
        dataIndex: 'zzab03',
        config: { type: 'select', data: { dictionary: 'kclb' } },
      },
      {
        title: '课程名称',
        dataIndex: 'zzab04',
      },
      {
        title: '适合年龄',
        dataIndex: 'zzab05',
      },
      {
        title: '时间安排',
        dataIndex: 'zzab06',
      },
      {
        title: '规格',
        dataIndex: 'zzab07',
      },
      {
        title: '价格',
        dataIndex: 'zzab08',
      },
      /*{
        title: '课程介绍',
        dataIndex: 'zzab09',
      },
      {
        title: '注意事项',
        dataIndex: 'zzab10',
      },*/
      {
        title: '封面图',
        dataIndex: 'zzab11',
        render: text => <UploadFieldImage value={text} height={50} />,
      },
      {
        title: '状态',
        dataIndex: 'zzab12',
        config: { type: 'state' },
      },
      {
        title: 'ID',
        dataIndex: 'zzab01',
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
        <Table config={tableConfig} columns={columns} rowKey="zzab01" />
      </div>
    </div>
  );
};

export default Zzab;
