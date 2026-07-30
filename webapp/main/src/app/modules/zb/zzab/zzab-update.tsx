import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, message, Divider, InputNumber, Button } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, ListInput, DictionarySelecter, UploadField, PopupSelecter, Upload } from 'react-infosys';
import moment from 'moment';
import { isEmpty, includes } from 'lodash';
import { tableConfig } from './zzab';
import useZzab, { baseUrl } from './zzab-hooks';
import ZzahSelector from 'app/component/popup/zzah-selector';
import MdEditor from 'app/component/markdown-editor';
import Material from 'app/component/material';
import { toast } from 'react-toastify';
import HtmlEditor from 'app/component/html-editor';
import './zzab-update.scss';
import axios from 'axios';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
const columns = [
  {
    title: '规格名称',
    dataIndex: 'zzabSpec07',
    required: true,
  },
  {
    title: '课程价格',
    dataIndex: 'zzabSpec03',
    required: true,
    width: 140,
  },
  {
    title: '课程节数',
    dataIndex: 'zzabSpec04',
    width: 140,
    required: true,
  },
  {
    title: '单节时长',
    dataIndex: 'zzabSpec05',
    width: 140,
    required: true,
  },
  {
    title: '时长单位',
    dataIndex: 'zzabSpec06',
    width: 140,
    required: true,
  },
  {
    title: '价格显示',
    dataIndex: 'zzabSpec08',
    required: true,
  },
];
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
export const ZzabUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const listInput = useRef<{ validate: () => boolean }>();
  const listInputZzah = useRef<{ validate: () => boolean }>();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzab();
  const [listValue, setListValue] = useState<any[]>([]);
  const [listValueZzah, setListValueZzah] = useState<any[]>([]);
  const [dicts, setDicts] = useState<any>();
  const [dictsZzah, setDictsZzah] = useState<any>();
  const upload = useRef<any>();
  const uploadVideo = useRef<any>();
  const material = useRef<any>();

  useEffect(() => {
    if (isNew()) {
      axios.get(`zb/api/common/nextSort/zzab`, {}).then(res => {
        setData({
          zzab12: true,
          zzab14: '1',
          zzab15: (res && res.data) || 1,
        });
        form.resetFields();
      });
    } else {
      get().then(res => {
        const zzab = res.data.zzab;
        setData(zzab);
        setListValue(res.data.specList ? res.data.specList : []);
        setListValueZzah(res.data.zzahMapList ? res.data.zzahMapList : []);
        console.log(res.data.specList);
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
      if (isEmpty(dicts.data)) {
        message.error('请添加至少一项规格');
        return;
      }
      if (!listInput.current.validate()) {
        return;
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
        zzab: {
          ...data,
          ...values,
          file: upload.current.getData(),
        },
        specList: dicts.data,
        zzahList: dictsZzah.data,
        deleted: dicts.deleted,
        fileVideo: uploadVideo.current.getData(),
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };
  const handelListChange = useCallback(
    e => {
      console.log('---handelListChange');
      console.log(e);
      setDicts(e);
    },
    [setDicts]
  );
  const handelListChangeZzah = useCallback(
    e => {
      console.log('---handelListChangeZzah');
      console.log(e);
      setDictsZzah(e);
    },
    [setDictsZzah]
  );

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  return (
    <UpdateDialog title="课程预约" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item
                label="类型"
                name="zzab02"
                rules={[
                  { max: 50, message: '超出类型的字数:50!' },
                  { required: true, message: '请输入类型!' },
                ]}
              >
                <DictionarySelecter dictionary="kcyylx" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item
                label="课程类别"
                name="zzab03"
                rules={[
                  { max: 50, message: '超出课程类别的字数:50!' },
                  { required: true, message: '请输入课程类别!' },
                ]}
              >
                <DictionarySelecter dictionary="kclb" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item
                label="课程名称"
                name="zzab04"
                rules={[
                  { max: 200, message: '超出课程名称的字数:200!' },
                  { required: true, message: '请输入课程名称!' },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="适合年龄" name="zzab05" rules={[{ max: 50, message: '超出适合年龄的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="时间安排" name="zzab06" rules={[{ max: 100, message: '超出时间安排的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="联系电话" name="zzab13" rules={[{ max: 50, message: '超出价格的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="价格" name="zzab08" rules={[{ max: 50, message: '超出价格的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="封面图" name="zzab11" rules={[{ max: 100, message: '超出图片的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzab" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="是否热销" name="zzab14" rules={[]}>
                <DictionarySelecter dictionary="yesOrNo" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="排序" name="zzab15" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="zzab12" rules={[]}>
                <StateInput />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="课程介绍" name="zzab09" rules={[]}>
                <HtmlEditor id={props.match.params.id} tableName="zzab" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="注意事项" name="zzab10" rules={[]}>
                <HtmlEditor id={props.match.params.id} tableName="zzab" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={uploadVideo} tableName="zzabVideo" tableId={data.zzab01} showFileName />
      </div>
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={upload} tableName="zzabImage" tableId={data.zzab01} showFileName />
      </div>
      <Divider orientation="left" plain>
        课程规格
      </Divider>
      <div style={{ maxHeight: 400, overflow: 'auto' }}>
        <ListInput
          columns={columns}
          value={listValue}
          rowKey="zzabSpec01"
          onChange={handelListChange}
          defaultRowValue={{ state: true }}
          ref={listInput}
        />
      </div>
      <Divider orientation="left" plain>
        上课地点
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
      <Material ref={material} id={props.match.params.id} type="2" tableName="zzab" />
    </UpdateDialog>
  );
};

export default ZzabUpdateDialog;
