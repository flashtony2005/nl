import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions, Divider, Table } from 'antd';
import { DetailDialog, DetailField, DateFormat, NumberFormat, StateText, Upload, DictionaryText, UploadFieldImage } from 'react-infosys';
import useZzab from './zzab-hooks';

const columns = [
  {
    title: '规格名称',
    dataIndex: 'zzabSpec07',
  },
  {
    title: '课程价格',
    dataIndex: 'zzabSpec03',
    required: true,
    width: 100,
  },
  {
    title: '课程节数',
    dataIndex: 'zzabSpec04',
    width: 100,
  },
  {
    title: '单节时长',
    dataIndex: 'zzabSpec05',
    width: 140,
  },
  {
    title: '时长单位',
    dataIndex: 'zzabSpec06',
    width: 140,
  },
  {
    title: '价格显示',
    dataIndex: 'zzabSpec08',
    required: true,
  },
];
export const ZzabDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <div>
      <Descriptions>
        <Descriptions.Item label="类型">
          <DictionaryText dictionary="kcyylx" value={data.zzab02} />
        </Descriptions.Item>
        <Descriptions.Item label="课程类别">
          <DictionaryText dictionary="kclb" value={data.zzab03} />
        </Descriptions.Item>
        <Descriptions.Item label="课程名称">{data.zzab04}</Descriptions.Item>
        <Descriptions.Item label="适合年龄">{data.zzab05}</Descriptions.Item>
        <Descriptions.Item label="时间安排">{data.zzab06}</Descriptions.Item>
        <Descriptions.Item label="规格">{data.zzab07}</Descriptions.Item>
        <Descriptions.Item label="价格" span={3}>
          {data.zzab08}
        </Descriptions.Item>
        <Descriptions.Item label="课程介绍" span={3}>
          {data.zzab09}
        </Descriptions.Item>
        <Descriptions.Item label="注意事项" span={3}>
          {data.zzab10}
        </Descriptions.Item>
        <Descriptions.Item label="图片">
          <UploadFieldImage value={data.zzab11} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="状态">
          <StateText value={data.zzab12} />
        </Descriptions.Item>
      </Descriptions>
      <Divider orientation="left" plain>
        课程规格
      </Divider>
      <Table dataSource={data.specList} columns={columns} pagination={false} size="small" rowKey="zzabSpec01" />
    </div>
  );
};

export const ZzabDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzab();

  useEffect(() => {
    get().then(res => {
      if (res.data && res.data.zzab) {
        res.data.zzab.specList = res.data.specList;
      }
      console.log(res.data.zzab);
      setData(res.data.zzab);
    });
  }, [get]);

  return (
    <DetailDialog title="课程预约" onClose={onDialogClose}>
      <div>
        <ZzabDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzab" tableId={data.zzab01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ZzabDetailDialog;
