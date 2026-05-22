import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions, TimePicker, InputNumber } from 'antd';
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
  DictionarySelecter,
} from 'react-infosys';
import useReservation from './reservation-hooks';
import moment from 'moment';

export const ReservationDetail = (props: { data: any }) => {
  const { data = {} } = props;

  const columns = [
    {
      title: '预约名',
      dataIndex: 'name',
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 100,
      text: text => <DictionaryText dictionary="yylx" value={text} />,
    },
    {
      title: '开始时间',
      dataIndex: 'starttime',
    },
    {
      title: '结束时间',
      dataIndex: 'endtime',
    },
    {
      title: '人数',
      dataIndex: 'viscount',
    },
    {
      title: '可预约人数',
      dataIndex: 'remcount',
    },
    {
      title: '备注',
      dataIndex: 'meno',
    },
  ];

  return (
    <div>
      <Descriptions>
        <Descriptions.Item label="标题">{data.title}</Descriptions.Item>
        <Descriptions.Item label="子标题">{data.subtitle}</Descriptions.Item>
        <Descriptions.Item label="缩略图">
          <UploadFieldImage value={data.thumbnail} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="内容" span={3}>
          {data.content}
        </Descriptions.Item>
        <Descriptions.Item label="周期">{data.type}</Descriptions.Item>
        <Descriptions.Item label="开始时间">
          <DateFormat value={data.starttime} />
        </Descriptions.Item>
        <Descriptions.Item label="结束时间">
          <DateFormat value={data.endtime} />
        </Descriptions.Item>
        <Descriptions.Item label="创建日期">
          <DateFormat value={data.created} />
        </Descriptions.Item>
        <Descriptions.Item label="最后更新日期">
          <DateFormat value={data.modified} />
        </Descriptions.Item>
        <Descriptions.Item label="状态">
          <StateText value={data.state === 1 ? true : false} />
        </Descriptions.Item>
        <Descriptions.Item label="备注信息" span={3}>
          {data.remarks}
        </Descriptions.Item>
      </Descriptions>
      <div>
        <h5>预约明细</h5>
        <ListInputText columns={columns} value={data.reseverionruleList} rowKey="id" scroll={{ y: 500 }} />
      </div>
    </div>
  );
};

export const ReservationDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useReservation();

  useEffect(() => {
    get().then(res =>
      setData({
        ...res.data,
        reseverionruleList: res.data.reseverionruleList.map(d => {
          d.starttime = moment(d.starttime).format('HH:mm:ss');
          d.endtime = moment(d.endtime).format('HH:mm:ss');
          return d;
        }),
      })
    );
  }, [get]);

  return (
    <DetailDialog title="预约表" onClose={onDialogClose}>
      <div>
        <ReservationDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="reservation" tableId={data.id} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ReservationDetailDialog;
