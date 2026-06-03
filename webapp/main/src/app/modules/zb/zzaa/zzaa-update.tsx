import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, UploadField } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzaa';
import useZzaa from './zzaa-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ZzaaUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzaa();
  // const upload = useRef<any>();

  useEffect(() => {
    if (isNew()) {
      setData({
        zzaa08: true,
      });
    } else {
      get().then(res => {
        setData(res.data);
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      // if (!upload.current.isDone()) {
      //   return false;
      // }
      const values = await form.validateFields();
      await update({
        ...data,
        ...values,
        //  file: upload.current.getData(),
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };

  return (
    <UpdateDialog title="首页图片或视频" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item
                label="标题"
                name="zzaa02"
                rules={[
                  { max: 100, message: '超出标题的字数:100!' },
                  { required: true, message: '请输入标题!' },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item
                label="类型"
                name="zzaa03"
                rules={[
                  { max: 50, message: '超出类型的字数:50!' },
                  { required: true, message: '请输入类型!' },
                ]}
              >
                <DictionarySelecter dictionary="sytpsplx" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="排序" name="zzaa04" rules={[{ required: true, message: '请输入排序!' }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="小程序打开类型" name="zzaa09" rules={[]}>
                <DictionarySelecter
                  selectMinNum={0}
                  emptyOption
                  dictionary={[
                    { id: 'image', text: '图片' },
                    { id: 'video', text: '视频' },
                    { id: 'page', text: '普通页面' },
                    { id: 'tabPage', text: '导航栏页面' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="图片" name="zzaa05" rules={[{ max: 100, message: '超出图片的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzaa" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="视频" name="zzaa06" rules={[{ max: 100, message: '超出视频的字数:100!' }]}>
                <UploadField subPath="Upload/Video/zzaa" listType="picture" accept="video/mp4" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="链接" name="zzaa07" rules={[{ max: 200, message: '超出链接的字数:200!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="zzaa08" rules={[]}>
                <StateInput />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
      {/* <div>
        <h5>附件</h5>
        <Upload ref={upload} tableName="zzaa" tableId={data.zzaa01} showFileName />
      </div>*/}
    </UpdateDialog>
  );
};

export default ZzaaUpdateDialog;
