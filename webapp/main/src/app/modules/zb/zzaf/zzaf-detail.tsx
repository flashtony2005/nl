import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, DetailField, DateFormat, NumberFormat, StateText, Upload, DictionaryText, UploadFieldImage } from 'react-infosys';
import useZzaf from './zzaf-hooks';

export const ZzafDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <Descriptions>
      <Descriptions.Item label="标题">{data.zzaf06}</Descriptions.Item>
      <Descriptions.Item label="联系方式">{data.zzaf02}</Descriptions.Item>
      <Descriptions.Item label="图片">
        <UploadFieldImage value={data.zzaf05} height={50} />
      </Descriptions.Item>
      <Descriptions.Item label="相关介绍">{data.zzaf03}</Descriptions.Item>
      <Descriptions.Item label="详情介绍">{data.zzaf04}</Descriptions.Item>
    </Descriptions>
  );
};

export const ZzafDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzaf();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="体育用品" onClose={onDialogClose}>
      <div>
        <ZzafDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzaf" tableId={data.zzaf01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ZzafDetailDialog;
