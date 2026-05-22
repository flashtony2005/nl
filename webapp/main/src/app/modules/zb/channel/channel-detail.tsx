import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, StateText, UploadFieldImage } from 'react-infosys';
import useChannel from './channel-hooks';

export const ChannelDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <Descriptions bordered column={1}>
      <Descriptions.Item label="名称">{data.name}</Descriptions.Item>
      <Descriptions.Item label="英文名称">{data.nameEn}</Descriptions.Item>
      <Descriptions.Item label="图片">
        <UploadFieldImage value={data.photo} height={50} />
      </Descriptions.Item>
      <Descriptions.Item label="序列">{data.orderNum}</Descriptions.Item>
      <Descriptions.Item label="状态">
        <StateText value={data.canDel === 0 ? true : false} />
      </Descriptions.Item>
      {/*<Descriptions.Item label="可以删除">{data.canDel}</Descriptions.Item>
      <Descriptions.Item label="是否删除">{data.isDel}</Descriptions.Item>*/}
    </Descriptions>
  );
};

export const ChannelDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useChannel();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="频道" onClose={onDialogClose}>
      <div>
        <ChannelDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="channel" tableId={data.id} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ChannelDetailDialog;
