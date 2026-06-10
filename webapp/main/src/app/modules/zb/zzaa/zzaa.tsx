import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar, UploadFieldImage, UploadFieldAttachment } from 'react-infosys';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/zzaa/list',
};
export const Zzaa = (props: RouteComponentProps<any>) => {
  const { setConfig } = useTable(tableConfig);
  const location = useLocation();

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'zzaa01',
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
        dataIndex: 'zzaa02',
      },
      {
        title: '类型',
        dataIndex: 'zzaa03',
        config: { type: 'select', data: { dictionary: 'sytpsplx' } },
      },
      {
        title: '排序',
        dataIndex: 'zzaa04',
      },
      {
        title: '图片',
        dataIndex: 'zzaa05',
        render: text => <UploadFieldImage value={text} height={50} />,
      },
      {
        title: '视频',
        dataIndex: 'zzaa06',
        render: text => <UploadFieldAttachment value={text} />,
      },
      {
        title: '链接',
        dataIndex: 'zzaa07',
      },
      {
        title: '状态',
        dataIndex: 'zzaa08',
        config: { type: 'state' },
      },
      {
        title: 'ID',
        dataIndex: 'zzaa01',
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
        <Table config={tableConfig} columns={columns} rowKey="zzaa01" />
      </div>
    </div>
  );
};

export default Zzaa;
