import React from 'react';
import { Descriptions } from 'antd';
import { DetailDialog, DictionaryText, useAuth } from 'react-infosys';

export const UserInfo = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const { account } = useAuth();

  return (
    <DetailDialog title="用户信息" onClose={onClose} size="md" isOpen={isOpen}>
      <div>
        <Descriptions column={2}>
          <Descriptions.Item label="姓名">{account.username}</Descriptions.Item>
          <Descriptions.Item label="登录名">{account.sub}</Descriptions.Item>
          <Descriptions.Item label="单位">{account.enterprise}</Descriptions.Item>
          <Descriptions.Item label="部门">{account.department}</Descriptions.Item>
          {/*<Descriptions.Item label="权限">
            <DictionaryText mode="multiple" value={account.authorities} url="system/api/authority/dictionary" />
          </Descriptions.Item>*/}
        </Descriptions>
      </div>
    </DetailDialog>
  );
};

export default UserInfo;
