import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Descriptions } from 'antd';
import { DetailDialog, DateFormat } from 'react-infosys';
import useErrorLog from './error_log-hooks';

export const ErrorLogDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <Descriptions>
      <Descriptions.Item label="时间">
        <DateFormat value={data.createTime} format="YYYY-MM-DD HH:mm:ss" />
      </Descriptions.Item>
      <Descriptions.Item label="模块" span={2}>
        {data.service}
      </Descriptions.Item>
      <Descriptions.Item label="信息">{data.message}</Descriptions.Item>
      <Descriptions.Item label="原因" span={2}>
        {data.cause}
      </Descriptions.Item>
      <Descriptions.Item label="类">{data.clazz}</Descriptions.Item>
      <Descriptions.Item label="方法">{data.method}</Descriptions.Item>
      <Descriptions.Item label="参数">{data.arguments}</Descriptions.Item>
      <Descriptions.Item label="栈">{data.stack}</Descriptions.Item>
    </Descriptions>
  );
};

export const ErrorLogDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useErrorLog();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="错误日志" onClose={onDialogClose}>
      <div>
        <ErrorLogDetail data={data} />
      </div>
    </DetailDialog>
  );
};

export default ErrorLogDetailDialog;
