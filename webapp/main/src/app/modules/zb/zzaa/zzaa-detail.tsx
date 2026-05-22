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
  UploadFieldImage, UploadFieldAttachment
} from 'react-infosys';
import useZzaa from './zzaa-hooks';

export const ZzaaDetail = (props:{data:any}) => {
  const {data={}} = props;

  return (
    <Descriptions>
      <Descriptions.Item label="标题">{data.zzaa02}</Descriptions.Item>
      <Descriptions.Item label="类型"><DictionaryText dictionary="sytpsplx" value={data.zzaa03} /></Descriptions.Item>
      <Descriptions.Item label="排序">{data.zzaa04}</Descriptions.Item>
      <Descriptions.Item label="图片"><UploadFieldImage value={data.zzaa05} height={50} /></Descriptions.Item>
      <Descriptions.Item label="视频"><UploadFieldAttachment value={data.zzaa06} /></Descriptions.Item>
      <Descriptions.Item label="链接">{data.zzaa07}</Descriptions.Item>
      <Descriptions.Item label="状态"><StateText value={data.zzaa08} /></Descriptions.Item>
    </Descriptions>
  )
}

export const ZzaaDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const {get,onDialogClose} = useZzaa();

  useEffect(()=>{
    get().then(res=>setData(res.data));
  },[get]);

  return (
    <DetailDialog title="首页图片或视频" onClose={onDialogClose} >
      <div>
        <ZzaaDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzaa" tableId={data.zzaa01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  )
};

export default ZzaaDetailDialog;
