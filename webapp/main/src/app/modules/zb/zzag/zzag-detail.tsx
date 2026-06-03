import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, DetailField, DateFormat, NumberFormat, StateText, Upload, DictionaryText, UploadFieldImage } from 'react-infosys';
import useZzag from './zzag-hooks';

export const ZzagDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <Descriptions>
      <Descriptions.Item label="标题名称">{data.zzag02}</Descriptions.Item>
      <Descriptions.Item label="坐标x">{data.zzag03}</Descriptions.Item>
      <Descriptions.Item label="坐标y">{data.zzag04}</Descriptions.Item>
      <Descriptions.Item label="地址">{data.zzag05}</Descriptions.Item>
      <Descriptions.Item label="联系电话">{data.zzag13}</Descriptions.Item>
      <Descriptions.Item label="活动开始日期">
        <DateFormat value={data.zzag06} />
      </Descriptions.Item>
      <Descriptions.Item label="活动结束日期">
        <DateFormat value={data.zzag07} />
      </Descriptions.Item>
      <Descriptions.Item label="详情介绍">{data.zzag08}</Descriptions.Item>
      <Descriptions.Item label="成绩查询">{data.zzag09}</Descriptions.Item>
      <Descriptions.Item label="往期精彩">{data.zzag10}</Descriptions.Item>
      <Descriptions.Item label="图片">
        <UploadFieldImage value={data.zzag11} height={50} />
      </Descriptions.Item>
      <Descriptions.Item label="状态">
        <StateText value={data.zzag12} />
      </Descriptions.Item>
    </Descriptions>
  );
};

export const ZzagDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzag();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="赛事活动" onClose={onDialogClose}>
      <div>
        <ZzagDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzag" tableId={data.zzag01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ZzagDetailDialog;
