import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, StateText } from 'react-infosys';
import useApplication from './application-hooks';

export const ApplicationDetail = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useApplication();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="应用管理" onClose={onDialogClose}>
      <div>
        <Descriptions title="应用管理">
          <Descriptions.Item label="名称">{data.name}</Descriptions.Item>
          <Descriptions.Item label="client id">{data.clientId}</Descriptions.Item>
          <Descriptions.Item label="client secret">{data.clientSecret}</Descriptions.Item>
          <Descriptions.Item label="authorized grant types">{data.grantTypes}</Descriptions.Item>
          <Descriptions.Item label="scope">{data.scope}</Descriptions.Item>
          <Descriptions.Item label="access token validity seconds">{data.accessTokenValiditySeconds}</Descriptions.Item>
          <Descriptions.Item label="refresh token validity seconds">{data.refreshTokenValiditySeconds}</Descriptions.Item>
          <Descriptions.Item label="redirect uri">{data.redirectUri}</Descriptions.Item>
          <Descriptions.Item label="authorities">{data.authorities}</Descriptions.Item>
          <Descriptions.Item label="auto approve">
            <StateText value={data.autoApprove} text={{ stateTrue: 'true', stateFalse: 'false' }} />
          </Descriptions.Item>
        </Descriptions>
      </div>
    </DetailDialog>
  );
};

export default ApplicationDetail;
