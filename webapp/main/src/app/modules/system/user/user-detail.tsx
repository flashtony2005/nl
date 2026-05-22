import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, DetailField, DateFormat, StateText, DictionaryText, DictionarySelecter } from 'react-infosys';
import useUser from './user-hooks';

export const UserDetail = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useUser();

  useEffect(() => {
    get().then(res =>
      setData({
        ...res.data,
        authorities: res.data.authorities.map(auth => auth.name),
      })
    );
  }, [get]);

  return (
    <DetailDialog title="用户信息" onClose={onDialogClose}>
      <div>
        <Descriptions title="用户信息">
          <Descriptions.Item label="姓名">{data.lastName}</Descriptions.Item>
          <Descriptions.Item label="登录名">{data.login}</Descriptions.Item>
          <Descriptions.Item label="电子邮箱">{data.email}</Descriptions.Item>
          <Descriptions.Item label="头像">{data.imageUrl}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <StateText value={data.activated} />
          </Descriptions.Item>
          <Descriptions.Item label="语言">{data.langKey}</Descriptions.Item>
          <Descriptions.Item label="重置时间">
            <DateFormat value={data.resetDate} />
          </Descriptions.Item>
          <Descriptions.Item label="权限">
            <DictionaryText mode="multiple" value={data.authorities} url="system/api/authority/dictionary" />
          </Descriptions.Item>
        </Descriptions>
      </div>
    </DetailDialog>
  );
};

export default UserDetail;
