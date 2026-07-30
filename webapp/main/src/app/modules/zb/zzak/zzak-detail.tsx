import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions, Divider } from 'antd';
import { DetailDialog, DetailField, DateFormat, NumberFormat, StateText, Upload, DictionaryText, UploadFieldImage } from 'react-infosys';
import useZzak from './zzak-hooks';

export const ZzakDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <>
      <Descriptions>
        <Descriptions.Item label="标题" span={3}>
          {data.zzak06}
        </Descriptions.Item>
        <Descriptions.Item label="运动类型">
          <DictionaryText dictionary="jxlx" value={data.zzak02} />
        </Descriptions.Item>
        <Descriptions.Item label="视频号feed-token">{data.zzak07}</Descriptions.Item>
        <Descriptions.Item label="封面图" span={3}>
          <UploadFieldImage value={data.zzak05} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="排序">{data.zzak09}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <StateText value={data.zzak08} />
        </Descriptions.Item>
        <Descriptions.Item label="ID">{data.zzak01}</Descriptions.Item>
        <Descriptions.Item label="相关介绍" span={3}>
          {data.zzak03}
        </Descriptions.Item>
        <Descriptions.Item label="详情介绍" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzak04 }} className="content-html" />
        </Descriptions.Item>
      </Descriptions>
    </>
  );
};

export const ZzakDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzak();

  useEffect(() => {
    get().then(res => setData(res.data.zzak));
  }, [get]);

  return (
    <DetailDialog title="视频号教学" onClose={onDialogClose}>
      <div>
        <ZzakDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzak" tableId={data.zzak01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ZzakDetailDialog;
