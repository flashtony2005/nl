import React, { useEffect, useMemo, createContext } from 'react';
import { Link, RouteComponentProps, useLocation } from 'react-router-dom';
import { Space, Divider } from 'antd';
import { Button, Row, Col } from 'reactstrap';
import { Table, TableConfig, useTable, TableToolBar } from 'react-infosys';

export const tableConfig = createContext(null);
export const defaultConfig = {
  ...TableConfig,
  url: 'zb/api/zzai/list',
};
export const Zzai = (props: RouteComponentProps<any>) => {
  const { setConfig } = useTable(tableConfig);
  const location = useLocation();

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'zzai01',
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
        title: '企业名称',
        dataIndex: 'zzai02',
      },
      {
        title: '联系电话',
        dataIndex: 'zzai10',
      },
      {
        title: '坐标x',
        dataIndex: 'zzai03',
      },
      {
        title: '坐标y',
        dataIndex: 'zzai04',
      },
      {
        title: '地址',
        dataIndex: 'zzai05',
      },
      {
        title: '宣传标语',
        dataIndex: 'zzai06',
        ellipsis: true,
      },
      /*{
        title: '企业介绍',
        dataIndex: 'zzai07',
      },
      {
        title: '师资力量',
        dataIndex: 'zzai08',
      },
      {
        title: '荣誉资质',
        dataIndex: 'zzai09',
      },*/
      {
        title: 'ID',
        dataIndex: 'zzai01',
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
        <Table config={tableConfig} columns={columns} rowKey="zzai01" />
      </div>
    </div>
  );
};

export default Zzai;
