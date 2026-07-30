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
  ListInputText,
  UploadFieldImage,
} from 'react-infosys';
import useZzad from './zzad-hooks';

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
export const ZzadDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <>
      <Descriptions>
        <Descriptions.Item label="套餐分类">
          <DictionaryText dictionary="xmfl" value={data.zzad02} />
        </Descriptions.Item>
        <Descriptions.Item label="套餐主题">{data.zzad03}</Descriptions.Item>
        <Descriptions.Item label="坐标x">{data.zzad04}</Descriptions.Item>
        <Descriptions.Item label="坐标y">{data.zzad05}</Descriptions.Item>
        <Descriptions.Item label="地址">{data.zzad06}</Descriptions.Item>
        <Descriptions.Item label="适合人数">{data.zzad07}</Descriptions.Item>
        <Descriptions.Item label="时长">{data.zzad08}</Descriptions.Item>
        <Descriptions.Item label="价格">{data.zzad09}</Descriptions.Item>
        <Descriptions.Item label="联系电话">{data.zzad15}</Descriptions.Item>
        <Descriptions.Item label="封面图">
          <UploadFieldImage value={data.zzad13} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="排序">{data.zzad16}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <StateText value={data.zzad14} />
        </Descriptions.Item>
        <Descriptions.Item label="流程安排" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzad10 }} className="content-html" />
        </Descriptions.Item>
        <Descriptions.Item label="服务说明" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzad11 }} className="content-html" />
        </Descriptions.Item>
        <Descriptions.Item label="注意事项" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzad12 }} className="content-html" />
        </Descriptions.Item>
        <Descriptions.Item label="ID">{data.zzad01}</Descriptions.Item>
      </Descriptions>
      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzadVideo" tableId={data.zzad01} showFileName readonly />
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzadImage" tableId={data.zzad01} showFileName readonly />
      {/*<Divider orientation="left" plain>
        场地
      </Divider>
      <ListInputText columns={columnsZzah} value={data.zzahList} rowKey="id" scroll={{ y: 500 }} />*/}
    </>
  );
};

export const ZzadDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzad();

  useEffect(() => {
    get().then(res => {
      if (res.data && res.data.zzad) {
        res.data.zzad.zzahList = res.data.zzahMapList;
      }
      setData(res.data.zzad);
    });
  }, [get]);

  return (
    <DetailDialog title="团建活动" onClose={onDialogClose}>
      <div>
        <ZzadDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzad" tableId={data.zzad01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ZzadDetailDialog;
