import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, message, Divider } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, UploadField, PopupSelecter, ListInput } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzag';
import useZzag from './zzag-hooks';
import { isEmpty } from 'lodash';
import ZzahSelector from 'app/component/popup/zzah-selector';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
const columnsZzah = [
  {
    title: '标题',
    dataIndex: 'zzah02',
    input: text => <div>{text}</div>,
  },
  {
    title: '地址',
    dataIndex: 'zzah05',
    input: text => <div>{text}</div>,
  },
  {
    title: '电话',
    dataIndex: 'zzah13',
    input: text => <div>{text}</div>,
  },
  {
    title: '排序',
    dataIndex: 'px',
    required: true,
    width: 80,
    input: () => <InputNumber />,
  },
];
export const ZzagUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzag();
  const listInputZzah = useRef<{ validate: () => boolean }>();
  const [listValueZzah, setListValueZzah] = useState<any[]>([]);
  const [dictsZzah, setDictsZzah] = useState<any>();
  const upload = useRef<any>();
  const uploadVideo = useRef<any>();

  useEffect(() => {
    if (isNew()) {
      setData({});
    } else {
      get().then(res => {
        if (res.data.zzag06) res.data.zzag06 = moment(res.data.zzag06);
        if (res.data.zzag07) res.data.zzag07 = moment(res.data.zzag07);
        setData(res.data);
        form.resetFields();
      });
      get().then(res => {
        const zzag = res.data.zzag;
        if (zzag.zzag06) zzag.zzag06 = moment(zzag.zzag06);
        if (zzag.zzag07) zzag.zzag07 = moment(zzag.zzag07);
        setData(zzag);
        setListValueZzah(res.data.zzahMapList ? res.data.zzahMapList : []);
        console.log(res.data.zzahMapList);
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      if (!upload.current.isDone()) {
        return false;
      }
      const values = await form.validateFields();
      if (isEmpty(dictsZzah.data)) {
        message.error('请添加至少一个场地');
        return;
      }
      if (!listInputZzah.current.validate()) {
        return;
      }
      const zzahData = dictsZzah.data.map(d => {
        d.articleId = d.id;
        d.orderNum = d.px;
        return d;
      });
      await update({
        zzag: {
          ...data,
          ...values,
          file: upload.current.getData(),
        },
        zzahList: dictsZzah.data,
        fileVideo: uploadVideo.current.getData(),
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };
  const handelListChangeZzah = useCallback(
    e => {
      console.log('---handelListChangeZzah');
      console.log(e);
      setDictsZzah(e);
    },
    [setDictsZzah]
  );

  return (
    <UpdateDialog title="赛事活动" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item label="标题名称" name="zzag02" rules={[{ max: 100, message: '超出标题名称的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标x" name="zzag03" rules={[{ max: 50, message: '超出坐标x的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标y" name="zzag04" rules={[{ max: 50, message: '超出坐标y的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="地址" name="zzag05" rules={[{ max: 200, message: '超出地址的字数:200!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="联系电话" name="zzag13" rules={[{ max: 200, message: '超出联系电话的字数:200!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="活动开始日期" name="zzag06" rules={[]}>
                <DatePicker />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="活动结束日期" name="zzag07" rules={[]}>
                <DatePicker />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="详情介绍" name="zzag08" rules={[]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="成绩查询" name="zzag09" rules={[]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="往期精彩" name="zzag10" rules={[]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="图片" name="zzag11" rules={[{ max: 100, message: '超出图片的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzag" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="zzag12" rules={[]}>
                <StateInput />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>

      <Divider orientation="left" plain>
        视频集
      </Divider>
      <div>
        <Upload ref={uploadVideo} tableName="zzagVideo" tableId={data.zzag01} showFileName />
      </div>
      <Divider orientation="left" plain>
        图片集
      </Divider>
      <div>
        <Upload ref={upload} tableName="zzagImage" tableId={data.zzag01} showFileName />
      </div>
      <Divider orientation="left" plain>
        场地
      </Divider>
      <div>
        <PopupSelecter
          value={JSON.stringify(listValueZzah)}
          onChange={d =>
            setListValueZzah(
              d
                ? JSON.parse(d).map((e, index) => {
                    e.px = index + 1;
                    return e;
                  })
                : []
            )
          }
        >
          <ZzahSelector returnRecord={true} />
        </PopupSelecter>
        <ListInput
          columns={columnsZzah}
          value={listValueZzah}
          rowKey="zzah01"
          ref={listInputZzah}
          onChange={handelListChangeZzah}
          canAdd={false}
          canDelete={false}
          style={{ marginTop: '10px' }}
          type={listValueZzah.length === 0 ? 'text' : 'input'}
        />
      </div>
    </UpdateDialog>
  );
};

export default ZzagUpdateDialog;
