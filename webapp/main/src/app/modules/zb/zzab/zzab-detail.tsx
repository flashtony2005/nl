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
import useZzab from './zzab-hooks';

export const ZzabDetail = (props:{data:any}) => {
  const {data={}} = props;

  return (
    <Descriptions>
      <Descriptions.Item label="类型"><DictionaryText dictionary="kcyylx" value={data.zzab02} /></Descriptions.Item>
      <Descriptions.Item label="课程类别"><DictionaryText dictionary="kclb" value={data.zzab03} /></Descriptions.Item>
      <Descriptions.Item label="课程名称">{data.zzab04}</Descriptions.Item>
      <Descriptions.Item label="适合年龄">{data.zzab05}</Descriptions.Item>
      <Descriptions.Item label="时间安排">{data.zzab06}</Descriptions.Item>
      <Descriptions.Item label="规格">{data.zzab07}</Descriptions.Item>
      <Descriptions.Item label="价格" span={3}>{data.zzab08}</Descriptions.Item>
      <Descriptions.Item label="课程介绍" span={3}>{data.zzab09}</Descriptions.Item>
      <Descriptions.Item label="注意事项" span={3}>{data.zzab10}</Descriptions.Item>
      <Descriptions.Item label="图片"><UploadFieldImage value={data.zzab11} height={50} /></Descriptions.Item>
      <Descriptions.Item label="状态"><StateText value={data.zzab12} /></Descriptions.Item>
    </Descriptions>
  )
}

export const ZzabDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const {get,onDialogClose} = useZzab();

  useEffect(()=>{
    get().then(res=>setData(res.data));
  },[get]);

  return (
    <DetailDialog title="课程预约" onClose={onDialogClose} >
      <div>
        <ZzabDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzab" tableId={data.zzab01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  )
};

export default ZzabDetailDialog;
