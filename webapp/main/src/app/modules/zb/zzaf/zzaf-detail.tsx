import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions, Divider } from 'antd';
import { DetailDialog, DetailField, DateFormat, NumberFormat, StateText, Upload, DictionaryText, UploadFieldImage } from 'react-infosys';
import useZzaf from './zzaf-hooks';

export const ZzafDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <>
      <Descriptions>
        <Descriptions.Item label="标题">{data.zzaf06}</Descriptions.Item>
        <Descriptions.Item label="联系方式">{data.zzaf02}</Descriptions.Item>
        <Descriptions.Item label="淘宝链接">{data.zzaf07}</Descriptions.Item>
        <Descriptions.Item label="封面图">
          <UploadFieldImage value={data.zzaf05} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="ID" span={2}>
          {data.zzaf01}
        </Descriptions.Item>
        <Descriptions.Item label="相关介绍" span={3}>
          {data.zzaf03}
        </Descriptions.Item>
        <Descriptions.Item label="详情介绍" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzaf04 }} className="content-html" />
        </Descriptions.Item>
      </Descriptions>
      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzafVideo" tableId={data.zzaf01} showFileName readonly />
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzafImage" tableId={data.zzaf01} showFileName readonly />
    </>
  );
};

export const ZzafDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzaf();

  useEffect(() => {
    get().then(res => setData(res.data.zzaf));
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
