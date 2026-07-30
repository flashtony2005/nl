import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, DetailField, DateFormat, NumberFormat, StateText, Upload, DictionaryText } from 'react-infosys';
import useZzaj from './zzaj-hooks';

export const ZzajDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <Descriptions>
      <Descriptions.Item label="名称">{data.zzaj02}</Descriptions.Item>
      <Descriptions.Item label="坐标x">{data.zzaj03}</Descriptions.Item>
      <Descriptions.Item label="坐标y">{data.zzaj04}</Descriptions.Item>
      <Descriptions.Item label="地址">{data.zzaj05}</Descriptions.Item>
      <Descriptions.Item label="联系电话">{data.zzaj08}</Descriptions.Item>
      {/*<Descriptions.Item label="排序">
        {data.zzaj10}
      </Descriptions.Item>*/}
      <Descriptions.Item label="ID">{data.zzaj01}</Descriptions.Item>
      <Descriptions.Item label="球场建设" span={3}>
        <span dangerouslySetInnerHTML={{ __html: data.zzaj06 }} className="content-html" />
      </Descriptions.Item>
      <Descriptions.Item label="工程展示" span={3}>
        <span dangerouslySetInnerHTML={{ __html: data.zzaj07 }} className="content-html" />
      </Descriptions.Item>
    </Descriptions>
  );
};

export const ZzajDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzaj();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="场地建设" onClose={onDialogClose}>
      <div>
        <ZzajDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzaj" tableId={data.zzaj01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ZzajDetailDialog;
