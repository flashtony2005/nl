import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, StateText } from 'react-infosys';
import useSubsystem from './subsystem-hooks';

export const SubsystemDetail = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useSubsystem();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="子系统" onClose={onDialogClose}>
      <div>
        <Descriptions title="子系统">
          <Descriptions.Item label="标题">{data.text}</Descriptions.Item>
          <Descriptions.Item label="链接">{data.url}</Descriptions.Item>
          <Descriptions.Item label="图标">{data.icon}</Descriptions.Item>
          <Descriptions.Item label="排序">{data.sort}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <StateText value={data.state} />
          </Descriptions.Item>
        </Descriptions>
      </div>
    </DetailDialog>
  );
};

export default SubsystemDetail;
