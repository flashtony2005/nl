import React, { useEffect, useMemo, useState } from 'react';
import { Link, RouteComponentProps } from 'react-router-dom';
import { Space, Divider, Table, Input } from 'antd';
import { Row, Col } from 'reactstrap';
import { getTables } from 'app/modules/develop/gencode/api';

export const FieldDictionary = (props: RouteComponentProps<any>) => {
  const [dataSource, setDataSource] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  const columns = useMemo(
    () => [
      {
        title: '操作',
        dataIndex: 'Name',
        render: id => (
          <Space split={<Divider type="vertical" />}>
            <Link className="link-edit" to={`${props.match.url}/${id}?from=${props.match.url}`}>
              编辑字段
            </Link>
          </Space>
        ),
      },
      {
        title: '表名',
        dataIndex: 'Name',
      },
      {
        title: '备注',
        dataIndex: 'Comment',
      },
    ],
    []
  );

  useEffect(() => {
    getTables().then(res => setDataSource(res.data));
  }, []);

  const handleSearch = e => setSearch(e);

  const getDataSource = () => {
    if (search) {
      return dataSource.filter(d => (d.Name && d.Name.includes(search)) || (d.Comment && d.Comment.includes(search)));
    }
    return dataSource;
  };

  return (
    <div className="d-flex flex-column full-content">
      <Row className="action-bar">
        <Col>&nbsp;</Col>
        <Col>
          <Input.Search onSearch={handleSearch} placeholder="请输入搜索条件" />
        </Col>
      </Row>
      <div className="flex-grow-1 full-content-table">
        <Table dataSource={getDataSource()} columns={columns} rowKey="Name" />
      </div>
    </div>
  );
};

export default FieldDictionary;
