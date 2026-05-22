import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import {Row,Descriptions} from 'antd';
import { DetailDialog,DetailField, DateFormat, NumberFormat, StateText, Upload, DictionaryText } from 'react-infosys';
import useZzad from './zzad-hooks';

export const ZzadDetail = (props:{data:any}) => {
  const {data={}} = props;

  return (
    <Descriptions>
      <Descriptions.Item label="套餐分类">{data.zzad02}</Descriptions.Item>
      <Descriptions.Item label="套餐主题">{data.zzad03}</Descriptions.Item>
      <Descriptions.Item label="坐标x">{data.zzad04}</Descriptions.Item>
      <Descriptions.Item label="坐标y">{data.zzad05}</Descriptions.Item>
      <Descriptions.Item label="地址">{data.zzad06}</Descriptions.Item>
      <Descriptions.Item label="适合人数">{data.zzad07}</Descriptions.Item>
      <Descriptions.Item label="时长">{data.zzad08}</Descriptions.Item>
      <Descriptions.Item label="价格">{data.zzad09}</Descriptions.Item>
      <Descriptions.Item label="流程安排">{data.zzad10}</Descriptions.Item>
      <Descriptions.Item label="服务说明">{data.zzad11}</Descriptions.Item>
      <Descriptions.Item label="注意事项">{data.zzad12}</Descriptions.Item>
      <Descriptions.Item label="图片">{data.zzad13}</Descriptions.Item>
      <Descriptions.Item label="状态"><StateText value={data.zzad14} /></Descriptions.Item>
    </Descriptions>
  )
}

export const ZzadDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const {get,onDialogClose} = useZzad();

  useEffect(()=>{
    get().then(res=>setData(res.data));
  },[get]);

  return (
    <DetailDialog title="团建活动" onClose={onDialogClose} >
      <div>
        <ZzadDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzad" tableId={data.zzad01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  )
};

export default ZzadDetailDialog;
