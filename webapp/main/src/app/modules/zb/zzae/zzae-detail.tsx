import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import {Row,Descriptions} from 'antd';
import { DetailDialog,DetailField, DateFormat, NumberFormat, StateText, Upload, DictionaryText } from 'react-infosys';
import useZzae from './zzae-hooks';

export const ZzaeDetail = (props:{data:any}) => {
  const {data={}} = props;

  return (
    <Descriptions>
      <Descriptions.Item label="运动类型">{data.zzae02}</Descriptions.Item>
      <Descriptions.Item label="标题">{data.zzae03}</Descriptions.Item>
      <Descriptions.Item label="内容">{data.zzae04}</Descriptions.Item>
      <Descriptions.Item label="坐标x">{data.zzae05}</Descriptions.Item>
      <Descriptions.Item label="坐标y">{data.zzae06}</Descriptions.Item>
      <Descriptions.Item label="地址">{data.zzae07}</Descriptions.Item>
      <Descriptions.Item label="时间"><DateFormat value={data.zzae08} /></Descriptions.Item>
      <Descriptions.Item label="人数">{data.zzae09}</Descriptions.Item>
      <Descriptions.Item label="运动水平">{data.zzae10}</Descriptions.Item>
      <Descriptions.Item label="注意事项">{data.zzae11}</Descriptions.Item>
      <Descriptions.Item label="图片">{data.zzae12}</Descriptions.Item>
      <Descriptions.Item label="状态"><StateText value={data.zzae13} /></Descriptions.Item>
    </Descriptions>
  )
}

export const ZzaeDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const {get,onDialogClose} = useZzae();

  useEffect(()=>{
    get().then(res=>setData(res.data));
  },[get]);

  return (
    <DetailDialog title="找搭子" onClose={onDialogClose} >
      <div>
        <ZzaeDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzae" tableId={data.zzae01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  )
};

export default ZzaeDetailDialog;
