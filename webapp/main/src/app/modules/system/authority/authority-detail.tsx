import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, DetailField, DateFormat, NumberFormat } from 'react-infosys';
import useAuthority from './authority-hooks';

export const AuthorityDetail = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useAuthority();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="角色信息" onClose={onDialogClose}>
      <div>
        <Descriptions title="角色信息">
          <Descriptions.Item label="角色名称">{data.name}</Descriptions.Item>
          <Descriptions.Item label="角色描述">{data.description}</Descriptions.Item>
        </Descriptions>
      </div>
    </DetailDialog>
  );
};

export default AuthorityDetail;
