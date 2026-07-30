import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions, Divider, InputNumber } from 'antd';
import {
  DetailDialog,
  DetailField,
  DateFormat,
  NumberFormat,
  StateText,
  Upload,
  DictionaryText,
  UploadFieldImage,
  ListInputText,
} from 'react-infosys';
import useZzae from './zzae-hooks';

const columnsZzah = [
  {
    title: '标题',
    dataIndex: 'zzah02',
  },
  {
    title: '地址',
    dataIndex: 'zzah05',
  },
  {
    title: '电话',
    dataIndex: 'zzah13',
  },
  {
    title: '排序',
    dataIndex: 'px',
    required: true,
    input: () => <InputNumber />,
  },
];
export const ZzaeDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <>
      <Descriptions>
        <Descriptions.Item label="运动类型">
          <DictionaryText dictionary="ydlx" value={data.zzae02} />
        </Descriptions.Item>
        <Descriptions.Item label="标题">{data.zzae03}</Descriptions.Item>
        <Descriptions.Item label="内容">{data.zzae04}</Descriptions.Item>
        <Descriptions.Item label="坐标x">{data.zzae05}</Descriptions.Item>
        <Descriptions.Item label="坐标y">{data.zzae06}</Descriptions.Item>
        <Descriptions.Item label="地址">{data.zzae07}</Descriptions.Item>
        <Descriptions.Item label="联系电话">{data.zzae15}</Descriptions.Item>
        <Descriptions.Item label="时间">
          <DateFormat value={data.zzae08} />
        </Descriptions.Item>
        <Descriptions.Item label="人数">{data.zzae09}</Descriptions.Item>
        <Descriptions.Item label="运动水平">{data.zzae10}</Descriptions.Item>
        <Descriptions.Item label="活动链接">{data.zzae14}</Descriptions.Item>
        <Descriptions.Item label="封面图">
          <UploadFieldImage value={data.zzae12} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="排序">{data.zzae16}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <StateText value={data.zzae13} />
        </Descriptions.Item>
        <Descriptions.Item label="ID">{data.zzae01}</Descriptions.Item>
        <Descriptions.Item label="注意事项" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzae11 }} className="content-html" />
        </Descriptions.Item>
      </Descriptions>
      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzaeVideo" tableId={data.zzae01} showFileName readonly />
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzaeImage" tableId={data.zzae01} showFileName readonly />
      {/*<Divider orientation="left" plain>
        场地
      </Divider>
      <ListInputText columns={columnsZzah} value={data.zzahList} rowKey="id" scroll={{ y: 500 }} />*/}
    </>
  );
};

export const ZzaeDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzae();

  useEffect(() => {
    get().then(res => {
      if (res.data && res.data.zzae) {
        res.data.zzae.zzahList = res.data.zzahMapList;
      }
      setData(res.data.zzae);
    });
  }, [get]);

  return (
    <DetailDialog title="找搭子" onClose={onDialogClose}>
      <div>
        <ZzaeDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzae" tableId={data.zzae01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ZzaeDetailDialog;
