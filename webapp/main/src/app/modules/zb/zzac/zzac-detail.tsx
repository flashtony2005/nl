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
import useZzac from './zzac-hooks';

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
export const ZzacDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <>
      <Descriptions>
        <Descriptions.Item label="项目分类">
          <DictionaryText dictionary="xmfl" value={data.zzac02} />
        </Descriptions.Item>
        <Descriptions.Item label="项目主题">{data.zzac03}</Descriptions.Item>
        <Descriptions.Item label="坐标x">{data.zzac04}</Descriptions.Item>
        <Descriptions.Item label="坐标y">{data.zzac05}</Descriptions.Item>
        <Descriptions.Item label="地址">{data.zzac06}</Descriptions.Item>
        <Descriptions.Item label="适合人群">{data.zzac07}</Descriptions.Item>
        <Descriptions.Item label="价格">{data.zzac08}</Descriptions.Item>
        <Descriptions.Item label="封面图">
          <UploadFieldImage value={data.zzac12} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="排序">{data.zzac15}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <StateText value={data.zzac13} />
        </Descriptions.Item>
        <Descriptions.Item label="ID" span={2}>
          {data.zzac01}
        </Descriptions.Item>
        <Descriptions.Item label="行程安排" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzac09 }} className="content-html" />
        </Descriptions.Item>
        <Descriptions.Item label="亮点介绍" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzac10 }} className="content-html" />
        </Descriptions.Item>
        <Descriptions.Item label="安全保障" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzac11 }} className="content-html" />
        </Descriptions.Item>
      </Descriptions>
      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzacVideo" tableId={data.zzac01} showFileName readonly />
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzacImage" tableId={data.zzac01} showFileName readonly />
      {/*<Divider orientation="left" plain>
        场地
      </Divider>
      <ListInputText columns={columnsZzah} value={data.zzahList} rowKey="id" scroll={{ y: 500 }} />*/}
    </>
  );
};

export const ZzacDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzac();

  useEffect(() => {
    get().then(res => {
      if (res.data && res.data.zzac) {
        res.data.zzac.zzahList = res.data.zzahMapList;
      }
      setData(res.data.zzac);
    });
  }, [get]);

  return (
    <DetailDialog title="农场研学" onClose={onDialogClose}>
      <div>
        <ZzacDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzac" tableId={data.zzac01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ZzacDetailDialog;
