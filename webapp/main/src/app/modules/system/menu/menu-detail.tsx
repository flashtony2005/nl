import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, StateText } from 'react-infosys';
import useMenu from './menu-hooks';

export const MenuDetail = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useMenu();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="系统菜单" onClose={onDialogClose}>
      <div>
        <Descriptions title="系统菜单">
          <Descriptions.Item label="标题">{data.text}</Descriptions.Item>
          <Descriptions.Item label="链接">{data.url}</Descriptions.Item>
          <Descriptions.Item label="图标">{data.icon}</Descriptions.Item>
          <Descriptions.Item label="排序">{data.sort}</Descriptions.Item>
          <Descriptions.Item label="父菜单">{data.parentId}</Descriptions.Item>
          <Descriptions.Item label="所属子系统">{data.systemId}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <StateText value={data.state} />
          </Descriptions.Item>
        </Descriptions>
      </div>
    </DetailDialog>
  );
};

export default MenuDetail;
