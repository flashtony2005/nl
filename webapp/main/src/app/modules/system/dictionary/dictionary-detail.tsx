import React, { useState, useEffect, useMemo } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions, Table, Divider } from 'antd';
import { DetailDialog, StateText } from 'react-infosys';
import useDictionary from './dictionary-hooks';

export const DictionaryDetail = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useDictionary();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  const columns = useMemo(
    () => [
      {
        title: '代码',
        dataIndex: 'code',
      },
      {
        title: '名称',
        dataIndex: 'name',
      },
      {
        title: '状态',
        dataIndex: 'state',
        render: value => <StateText value={value} />,
      },
    ],
    []
  );

  return (
    <DetailDialog title="数据字典" onClose={onDialogClose}>
      <div>
        <Descriptions title="数据字典">
          <Descriptions.Item label="分类代码">{data.catalogCode}</Descriptions.Item>
          <Descriptions.Item label="分类名">{data.catalogName}</Descriptions.Item>
        </Descriptions>
        <Divider plain className="border-info">
          数据字典
        </Divider>
        <Table dataSource={data.dataSource} columns={columns} pagination={false} size="small" rowKey="id" />
      </div>
    </DetailDialog>
  );
};

export default DictionaryDetail;
