import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, StateText } from 'react-infosys';
import usePermission from './permission-hooks';

export const PermissionDetail = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = usePermission();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="权限设置" onClose={onDialogClose}>
      <div>
        <Descriptions title="">
          <Descriptions.Item label="权限ID">{data.id}</Descriptions.Item>
          <Descriptions.Item label="权限名称">{data.name}</Descriptions.Item>
          <Descriptions.Item label="权限类型">{data.type}</Descriptions.Item>
          <Descriptions.Item label="权限设置">{data.config}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <StateText value={data.state} />
          </Descriptions.Item>
        </Descriptions>
      </div>
    </DetailDialog>
  );
};

export default PermissionDetail;
