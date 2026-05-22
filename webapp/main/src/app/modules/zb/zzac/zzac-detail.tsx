import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import {Row,Descriptions} from 'antd';
import {
  DetailDialog,
  DetailField,
  DateFormat,
  NumberFormat,
  StateText,
  Upload,
  DictionaryText,
  UploadFieldImage
} from 'react-infosys';
import useZzac from './zzac-hooks';

export const ZzacDetail = (props:{data:any}) => {
  const {data={}} = props;

  return (
    <Descriptions>
      <Descriptions.Item label="项目分类"><DictionaryText dictionary="xmfl" value={data.zzac02} /></Descriptions.Item>
      <Descriptions.Item label="项目主题">{data.zzac03}</Descriptions.Item>
      <Descriptions.Item label="坐标x">{data.zzac04}</Descriptions.Item>
      <Descriptions.Item label="坐标y">{data.zzac05}</Descriptions.Item>
      <Descriptions.Item label="地址">{data.zzac06}</Descriptions.Item>
      <Descriptions.Item label="适合人群">{data.zzac07}</Descriptions.Item>
      <Descriptions.Item label="价格" span={3}>{data.zzac08}</Descriptions.Item>
      <Descriptions.Item label="行程安排" span={3}>{data.zzac09}</Descriptions.Item>
      <Descriptions.Item label="亮点介绍" span={3}>{data.zzac10}</Descriptions.Item>
      <Descriptions.Item label="安全保障" span={3}>{data.zzac11}</Descriptions.Item>
      <Descriptions.Item label="图片"><UploadFieldImage value={data.zzac12} height={50} /></Descriptions.Item>
      <Descriptions.Item label="状态"><StateText value={data.zzac13} /></Descriptions.Item>
    </Descriptions>
  )
}

export const ZzacDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const {get,onDialogClose} = useZzac();

  useEffect(()=>{
    get().then(res=>setData(res.data));
  },[get]);

  return (
    <DetailDialog title="农场研学" onClose={onDialogClose} >
      <div>
        <ZzacDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzac" tableId={data.zzac01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  )
};

export default ZzacDetailDialog;
