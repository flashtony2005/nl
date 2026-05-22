import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Button, message, TimePicker } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, UploadField, DictionaryText, ListInput } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './reservation';
import useReservation from './reservation-hooks';
import MdEditor from 'app/component/markdown-editor';
import HtmlEditor from 'app/component/html-editor';
import { toast } from 'react-toastify';
import { isEmpty } from 'lodash';
import dayjs from 'dayjs';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ReservationUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useReservation();
  // const upload = useRef<any>();
  const material = useRef<any>();
  const listInput = useRef<any>();
  const [listValue, setListValue] = useState<any[]>([]);
  const [reservation, setReservation] = useState<any>();

  useEffect(() => {
    if (isNew()) {
      setData({});
    } else {
      get().then(res => {
        if (res.data.starttime) res.data.starttime = moment(res.data.starttime);
        if (res.data.endtime) res.data.endtime = moment(res.data.endtime);
        if (res.data.created) res.data.created = moment(res.data.created);
        if (res.data.modified) res.data.modified = moment(res.data.modified);
        setData(res.data);
        setListValue(
          res.data.reseverionruleList.map(d => {
            d.starttime = moment(moment(d.starttime).utcOffset(8), 'HH:mm:ss');
            d.endtime = moment(moment(d.endtime).utcOffset(8), 'HH:mm:ss');
            return d;
          })
        );
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      // if (!upload.current.isDone()) {
      //   return false;
      // }
      if (isEmpty(listInput.current.getData())) {
        message.error('请添加至少一项预约明细');
        return;
      }
      if (!listInput.current.validate()) {
        return;
      }
      for (let i = 0; i < reservation.data.length; i++) {
        if (reservation.data[i].endtime <= reservation.data[i].starttime) {
          message.error('第' + (i + 1) + '条预约明细的结束时间必须大于开始时间');
          return;
          break;
        }
        if (reservation.data[i - 1]) {
          if (
            !(
              (reservation.data[i].starttime < reservation.data[i - 1].starttime &&
                reservation.data[i].endtime <= reservation.data[i - 1].starttime) ||
              (reservation.data[i].starttime >= reservation.data[i - 1].endtime &&
                reservation.data[i].endtime > reservation.data[i - 1].endtime)
            )
          ) {
            message.error('第' + (i + 1) + '条预约明细的已有时间段存在');
            return;
            break;
          }
        }
      }
      reservation.data.filter((d, index) => {});
      const values = await form.validateFields();
      if (values.state != null) {
        values.state = values.state === true ? 1 : 0;
      } else {
        values.state = data.state === true ? 1 : 0;
      }
      const reservationData = reservation.data.map(d => {
        d.starttime = moment(moment(d.starttime).utcOffset(8), 'HH:mm:ss');
        d.endtime = moment(moment(d.endtime).utcOffset(8), 'HH:mm:ss');
        return d;
      });
      await update({
        reservation: { ...data, ...values },
        data: reservationData,
        deleted: listInput.current.getDeleted(),
        //  file: upload.current.getData(),
      }).then(reload);
      return true;
    } catch (e) {
      message.error(e.response.data);
      return false;
    }
  };

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  const columns = [
    {
      title: '预约名',
      dataIndex: 'name',
      required: true,
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 100,
      input: () => <DictionarySelecter dictionary="yylx" selectMinNum={0} />,
    },
    {
      title: '开始时间',
      dataIndex: 'starttime',
      required: true,
      input: () => <TimePicker />,
    },
    {
      title: '结束时间',
      dataIndex: 'endtime',
      required: true,
      input: () => <TimePicker />,
    },
    {
      title: '人数',
      dataIndex: 'viscount',
      required: true,
      input: () => <InputNumber min={1} />,
    },
    {
      title: '可预约人数',
      dataIndex: 'remcount',
      input(text) {
        return <span>{text}</span>;
      },
    },
    {
      title: '备注',
      dataIndex: 'meno',
    },
  ];

  const handelListChange = useCallback(e => {
    setReservation(e);
  }, []);

  return (
    <UpdateDialog title="预约表" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item
                label="标题"
                name="title"
                rules={[
                  { max: 256, message: '超出标题的字数:256!' },
                  { required: true, message: '请输入标题!' },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="子标题" name="subtitle" rules={[{ max: 256, message: '超出子标题的字数:256!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="缩略图" name="thumbnail" rules={[{ max: 255, message: '超出缩略图的字数:255!' }]}>
                <UploadField subPath="Upload/Picture/reservation" listType="picture" />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="内容" name="content" rules={[]}>
                <MdEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="reservation" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="周期" name="type" rules={[{ max: 250, message: '超出周期的字数:250!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="开始时间" name="starttime" rules={[{ required: true, message: '请输入开始时间!' }]}>
                <DatePicker />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="结束时间" name="endtime" rules={[{ required: true, message: '请输入结束时间!' }]}>
                <DatePicker />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="state" rules={[]}>
                <StateInput />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="备注信息" name="remarks" rules={[]}>
                <Input.TextArea rows={5} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
        <h5>预约明细</h5>
        <ListInput
          columns={columns}
          value={listValue}
          rowKey="id"
          ref={listInput}
          onChange={handelListChange}
          style={{ marginTop: '10px' }}
        />
      </div>
      {/* <div>
        <h5>附件</h5>
        <Upload ref={upload} tableName="reservation" tableId={data.id} showFileName />
      </div>*/}
    </UpdateDialog>
  );
};

export default ReservationUpdateDialog;
