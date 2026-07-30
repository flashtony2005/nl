import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions, InputNumber, Divider } from 'antd';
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
import useZzag from './zzag-hooks';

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
export const ZzagDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <>
      <Descriptions>
        <Descriptions.Item label="标题名称">{data.zzag02}</Descriptions.Item>
        <Descriptions.Item label="坐标x">{data.zzag03}</Descriptions.Item>
        <Descriptions.Item label="坐标y">{data.zzag04}</Descriptions.Item>
        <Descriptions.Item label="地址">{data.zzag05}</Descriptions.Item>
        <Descriptions.Item label="联系电话">{data.zzag13}</Descriptions.Item>
        <Descriptions.Item label="活动开始日期">
          <DateFormat value={data.zzag06} />
        </Descriptions.Item>
        <Descriptions.Item label="活动结束日期">
          <DateFormat value={data.zzag07} />
        </Descriptions.Item>
        <Descriptions.Item label="封面图">
          <UploadFieldImage value={data.zzag11} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="排序">{data.zzag14}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <StateText value={data.zzag12} />
        </Descriptions.Item>
        <Descriptions.Item label="ID" span={2}>
          {data.zzag01}
        </Descriptions.Item>
        <Descriptions.Item label="详情介绍" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzag08 }} className="content-html" />
        </Descriptions.Item>
        <Descriptions.Item label="成绩查询" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzag09 }} className="content-html" />
        </Descriptions.Item>
        <Descriptions.Item label="往期精彩" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzag10 }} className="content-html" />
        </Descriptions.Item>
      </Descriptions>
      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzagVideo" tableId={data.zzag01} showFileName readonly />
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzagImage" tableId={data.zzag01} showFileName readonly />
      {/*<Divider orientation="left" plain>
        场地
      </Divider>
      <ListInputText columns={columnsZzah} value={data.zzahList} rowKey="id" scroll={{ y: 500 }} />*/}
    </>
  );
};

export const ZzagDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzag();

  useEffect(() => {
    get().then(res => {
      if (res.data && res.data.zzag) {
        res.data.zzag.zzahList = res.data.zzahMapList;
      }
      setData(res.data.zzag);
    });
  }, [get]);

  return (
    <DetailDialog title="赛事活动" onClose={onDialogClose}>
      <div>
        <ZzagDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzag" tableId={data.zzag01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ZzagDetailDialog;
