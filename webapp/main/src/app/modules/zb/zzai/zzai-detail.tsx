import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, DetailField, DateFormat, NumberFormat, StateText, Upload, DictionaryText } from 'react-infosys';
import useZzai from './zzai-hooks';

export const ZzaiDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <Descriptions>
      <Descriptions.Item label="企业名称">{data.zzai02}</Descriptions.Item>
      <Descriptions.Item label="坐标x">{data.zzai03}</Descriptions.Item>
      <Descriptions.Item label="坐标y">{data.zzai04}</Descriptions.Item>
      <Descriptions.Item label="地址">{data.zzai05}</Descriptions.Item>
      <Descriptions.Item label="联系电话" span={2}>
        {data.zzai10}
      </Descriptions.Item>
      <Descriptions.Item label="宣传标语" span={3}>
        {data.zzai06}
      </Descriptions.Item>
      <Descriptions.Item label="企业介绍" span={3}>
        <span dangerouslySetInnerHTML={{ __html: data.zzai07 }} className="content-html" />
      </Descriptions.Item>
      <Descriptions.Item label="师资力量" span={3}>
        <span dangerouslySetInnerHTML={{ __html: data.zzai08 }} className="content-html" />
      </Descriptions.Item>
      <Descriptions.Item label="荣誉资质" span={3}>
        <span dangerouslySetInnerHTML={{ __html: data.zzai09 }} className="content-html" />
      </Descriptions.Item>
      <Descriptions.Item label="ID">{data.zzai01}</Descriptions.Item>
    </Descriptions>
  );
};

export const ZzaiDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzai();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="企业简介" onClose={onDialogClose}>
      <div>
        <ZzaiDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzai" tableId={data.zzai01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ZzaiDetailDialog;
