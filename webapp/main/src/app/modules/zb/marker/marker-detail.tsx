import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, UploadFieldImage, UploadFieldAttachment, StateText } from 'react-infosys';
import useMarker from './marker-hooks';

export const MarkerDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <Descriptions column={2}>
      {/*<Descriptions.Item label="管理员id">{data.adminId}</Descriptions.Item>*/}
      <Descriptions.Item label="名称">{data.name}</Descriptions.Item>
      <Descriptions.Item label="英文名称 ">{data.nameEn}</Descriptions.Item>
      <Descriptions.Item label="摘要" span={3}>
        {data.content}
      </Descriptions.Item>
      <Descriptions.Item label="注解" span={2}>
        {data.descCn}
      </Descriptions.Item>
      <Descriptions.Item label="英文注解 " span={2}>
        {data.descEn}
      </Descriptions.Item>
      <Descriptions.Item label="中文讲解">
        <UploadFieldAttachment value={data.explainCn} />
      </Descriptions.Item>
      <Descriptions.Item label="英文讲解">
        <UploadFieldAttachment value={data.explainEn} />
      </Descriptions.Item>
      <Descriptions.Item label="频道">{data.channelName}</Descriptions.Item>
      <Descriptions.Item label="序列">{data.orderNum}</Descriptions.Item>
      <Descriptions.Item label="图片">
        <UploadFieldImage value={data.photo} height={50} />
      </Descriptions.Item>
      <Descriptions.Item label="图片">
        <UploadFieldImage value={data.photoList} height={50} />
      </Descriptions.Item>
      <Descriptions.Item label="标签">{data.tag}</Descriptions.Item>
      <Descriptions.Item label="纬度">{data.lat}</Descriptions.Item>
      <Descriptions.Item label="经度">{data.lng}</Descriptions.Item>
      <Descriptions.Item label="开放时间">{data.openTime}</Descriptions.Item>
      <Descriptions.Item label="电话">{data.phone}</Descriptions.Item>
      <Descriptions.Item label="地址">{data.address}</Descriptions.Item>
      <Descriptions.Item label="是否外link">{data.isOutLink}</Descriptions.Item>
      <Descriptions.Item label="link">{data.outLink}</Descriptions.Item>
      <Descriptions.Item label="状态">
        <StateText value={data.status === '1' ? true : false} />
      </Descriptions.Item>
      {/*<Descriptions.Item label="是否删除">{data.isDel}</Descriptions.Item>
      <Descriptions.Item label="时间">{data.createTime}</Descriptions.Item>
      <Descriptions.Item label="状态">{data.status}</Descriptions.Item>
      <Descriptions.Item label="能否打卡">{data.canDaka}</Descriptions.Item>
      <Descriptions.Item label="频道">{data.channelName}</Descriptions.Item>
      <Descriptions.Item label="频道图示">{data.channelPhoto}</Descriptions.Item>*/}
    </Descriptions>
  );
};

export const MarkerDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useMarker();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="标示点" onClose={onDialogClose}>
      <div>
        <MarkerDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="marker" tableId={data.id} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default MarkerDetailDialog;
