import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, DateFormat } from 'react-infosys';
import useOperationLog from './operation_log-hooks';

export const OperationLogDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <Descriptions>
      <Descriptions.Item label="用户">{data.user}</Descriptions.Item>
      <Descriptions.Item label="操作">{data.operation}</Descriptions.Item>
      <Descriptions.Item label="时间">
        <DateFormat value={data.operationTime} format="YYYY-MM-DD HH:mm:ss" />
      </Descriptions.Item>
      <Descriptions.Item label="ip地址">{data.ip}</Descriptions.Item>
      <Descriptions.Item label="访问链接">{data.url}</Descriptions.Item>
    </Descriptions>
  );
};

export const OperationLogDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useOperationLog();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="操作日志" onClose={onDialogClose}>
      <div>
        <OperationLogDetail data={data} />
      </div>
    </DetailDialog>
  );
};

export default OperationLogDetailDialog;
