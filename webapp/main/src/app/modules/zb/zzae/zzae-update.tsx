import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, message, Divider } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, PopupSelecter, ListInput, UploadField } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzae';
import useZzae from './zzae-hooks';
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
export const ZzaeUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzae();
  const upload = useRef<any>();
  const uploadVideo = useRef<any>();
  const listInputZzah = useRef<{ validate: () => boolean }>();
  const [listValueZzah, setListValueZzah] = useState<any[]>([]);
  const [dictsZzah, setDictsZzah] = useState<any>();

  useEffect(() => {
    if (isNew()) {
      setData({});
    } else {
      get().then(res => {
        const zzae = res.data.zzae;
        if (zzae.zzae08) zzae.zzae08 = moment(zzae.zzae08);
        setData(zzae);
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
        zzae: {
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
      setDictsZzah(e);
    },
    [setDictsZzah]
  );

  return (
    <UpdateDialog title="找搭子" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item label="运动类型" name="zzae02" rules={[{ max: 50, message: '超出运动类型的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="标题" name="zzae03" rules={[{ max: 100, message: '超出标题的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="内容" name="zzae04" rules={[{ max: 200, message: '超出内容的字数:200!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标x" name="zzae05" rules={[{ max: 50, message: '超出坐标x的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标y" name="zzae06" rules={[{ max: 50, message: '超出坐标y的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="地址" name="zzae07" rules={[{ max: 200, message: '超出地址的字数:200!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="联系电话" name="zzae15" rules={[{ max: 200, message: '超出联系电话的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="时间" name="zzae08" rules={[]}>
                <DatePicker />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="人数" name="zzae09" rules={[{ max: 50, message: '超出人数的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="运动水平" name="zzae10" rules={[{ max: 50, message: '超出运动水平的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="注意事项" name="zzae11" rules={[]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="活动链接" name="zzae14" rules={[]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="图片" name="zzae12" rules={[{ max: 100, message: '超出图片的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzae" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="zzae13" rules={[]}>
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
        <Upload ref={uploadVideo} tableName="zzaeVideo" tableId={data.zzae01} showFileName />
      </div>
      <Divider orientation="left" plain>
        图片集
      </Divider>
      <div>
        <Upload ref={upload} tableName="zzaeImage" tableId={data.zzae01} showFileName />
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

export default ZzaeUpdateDialog;
