import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, StateText, DictionaryText } from 'react-infosys';
import useEnterprise from './enterprise-hooks';

export const EnterpriseDetail = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useEnterprise();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="企业信息" onClose={onDialogClose}>
      <div>
        <Descriptions title="企业信息" column={2}>
          <Descriptions.Item label="企业名称">{data.name}</Descriptions.Item>
          <Descriptions.Item label="企业简称">{data.shortName}</Descriptions.Item>
          <Descriptions.Item label="企业类型">
            <DictionaryText value={data.type} dictionary="sys_enterprise" />
          </Descriptions.Item>
          <Descriptions.Item label="法人代表">{data.legal}</Descriptions.Item>
          <Descriptions.Item label="联系电话">{data.contact}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <StateText value={data.state} />
          </Descriptions.Item>
        </Descriptions>
      </div>
    </DetailDialog>
  );
};

export default EnterpriseDetail;
