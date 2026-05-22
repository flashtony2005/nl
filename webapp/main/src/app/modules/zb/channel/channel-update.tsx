import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, UploadField, StateInput } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './channel';
import useChannel from './channel-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ChannelUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useChannel();
  // const upload = useRef<any>();

  useEffect(() => {
    if (isNew()) {
      setData({
        canDel: true,
      });
    } else {
      get().then(res => {
        setData({
          ...res.data,
          canDel: res.data.canDel === 0 ? true : false,
        });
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
      if (values.canDel != null) {
        values.canDel = values.canDel === true ? 0 : 1;
      } else {
        values.canDel = data.canDel === true ? 0 : 1;
      }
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
    <UpdateDialog title="频道" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={1}>
            <Col>
              <Form.Item label="名称" name="name" rules={[{ max: 100, message: '超出名称的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="英文名称" name="nameEn" rules={[{ max: 100, message: '超出英文名称的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="图片" name="photo" rules={[]}>
                <UploadField subPath="Upload/Picture/channel" listType="picture" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="序列" name="orderNum" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="canDel" rules={[]}>
                <StateInput />
              </Form.Item>
            </Col>
            {/*<Col><Form.Item
            label="可以删除"
            name="canDel"
            rules={[
            ]}
          >
            <InputNumber style={{width: '100%'}} />
          </Form.Item></Col>
          <Col><Form.Item
            label="是否删除"
            name="isDel"
            rules={[
            ]}
          >
            <InputNumber style={{width: '100%'}} />
          </Form.Item></Col>*/}
          </Row>
        </Form>
      </div>
      {/* <div>
        <h5>附件</h5>
        <Upload ref={upload} tableName="channel" tableId={data.id} showFileName />
      </div>*/}
    </UpdateDialog>
  );
};

export default ChannelUpdateDialog;
