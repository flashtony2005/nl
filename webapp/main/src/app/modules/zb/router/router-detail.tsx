import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions, Input, InputNumber } from 'antd';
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
import useRouter from './router-hooks';

export const RouterDetail = (props: { data: any }) => {
  const { data = {} } = props;

  const columns = [
    {
      title: '经度',
      dataIndex: 'lng',
    },
    {
      title: '纬度',
      dataIndex: 'lat',
    },
  ];

  const columnsMarker = [
    {
      title: 'id',
      dataIndex: 'id',
    },
    {
      title: '名称',
      dataIndex: 'name',
    },
    {
      title: '排序',
      dataIndex: 'px',
    },
  ];

  return (
    <div>
      <Descriptions column={2}>
        <Descriptions.Item label="名称" span={2}>
          {data.name}
        </Descriptions.Item>
        <Descriptions.Item label="注解" span={2}>
          {data.desc}
        </Descriptions.Item>
        {/*<Descriptions.Item label="英文注解 ">{data.descEn}</Descriptions.Item>*/}
        <Descriptions.Item label="英文名称">{data.nameEn}</Descriptions.Item>
        <Descriptions.Item label="序列">{data.orderNum}</Descriptions.Item>
        <Descriptions.Item label="图片">
          <UploadFieldImage value={data.photo} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="图片">
          <UploadFieldImage value={data.photoList} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="时长">{data.timeLong}</Descriptions.Item>
        <Descriptions.Item label="距离">{data.distance}</Descriptions.Item>
        <Descriptions.Item label="是否外link">{data.isOutLink}</Descriptions.Item>
        <Descriptions.Item label="link">{data.outLink}</Descriptions.Item>
        <Descriptions.Item label="内容">{data.content}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <StateText value={data.status === 1 ? true : false} />
        </Descriptions.Item>
        {/*<Descriptions.Item label="状态">{data.status}</Descriptions.Item>
        <Descriptions.Item label="是否删除">{data.isDel}</Descriptions.Item>
        <Descriptions.Item label="时间">{data.createTime}</Descriptions.Item>
        <Descriptions.Item label="标示">{data.markerList}</Descriptions.Item>
        <Descriptions.Item label="线路">{data.polyline}</Descriptions.Item>*/}
      </Descriptions>
      <div>
        <h5>景点标记点</h5>
        <ListInputText columns={columnsMarker} value={data.markers} rowKey="id" scroll={{ y: 500 }} />
      </div>
      <div style={{ marginTop: '20px' }}>
        <h5>线路</h5>
        <ListInputText columns={columns} value={data.polyline} rowKey="id" scroll={{ y: 500 }} />
      </div>
    </div>
  );
};

export const RouterDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useRouter();

  useEffect(() => {
    get().then(res => {
      setData({
        ...res.data,
        polyline: JSON.parse(res.data.polyline),
        markers: res.data.markers.map((d, index) => {
          d.px = index + 1;
          return d;
        }),
      });
    });
  }, [get]);

  return (
    <DetailDialog title="线路" onClose={onDialogClose}>
      <div>
        <RouterDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="router" tableId={data.id} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default RouterDetailDialog;
