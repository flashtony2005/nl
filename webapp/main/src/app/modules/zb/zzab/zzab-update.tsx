import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import {Form,Input,InputNumber,DatePicker} from 'antd';
import {Row, Col} from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, UploadField } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzab';
import useZzab from './zzab-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ZzabUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const {get,update,onDialogClose,isNew} = useZzab();
  // const upload = useRef<any>();

  useEffect(()=>{
    if (isNew()) {
      setData({
        zzab12:true
      });
    } else {
      get().then(res=>{
        setData(res.data);
        form.resetFields();
      });
    }
  },[form, get, isNew]);

  const saveMethod = async ()=>{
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
    }catch(e) {
      return false;
    }
  };

  return (
    <UpdateDialog title="课程预约" onClose={onDialogClose} saveMethod={saveMethod} >
      <div>
        <Form form={form} {...layout} initialValues={data} ><Row xs={2}>
          <Col><Form.Item
            label="类型"
            name="zzab02"
            rules={[
                {max: 50, message: '超出类型的字数:50!'},
                { required: true, message: '请输入类型!' },
            ]}
          >
            <DictionarySelecter dictionary="kcyylx" />
          </Form.Item></Col>
          <Col><Form.Item
            label="课程类别"
            name="zzab03"
            rules={[
                {max: 50, message: '超出课程类别的字数:50!'},
                { required: true, message: '请输入课程类别!' },
            ]}
          >
            <DictionarySelecter dictionary="kclb" />
          </Form.Item></Col>
          <Col><Form.Item
            label="课程名称"
            name="zzab04"
            rules={[
                {max: 200, message: '超出课程名称的字数:200!'},
                { required: true, message: '请输入课程名称!' },
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="适合年龄"
            name="zzab05"
            rules={[
                {max: 50, message: '超出适合年龄的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="时间安排"
            name="zzab06"
            rules={[
                {max: 100, message: '超出时间安排的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="规格"
            name="zzab07"
            rules={[
                {max: 50, message: '超出规格的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="价格"
            name="zzab08"
            rules={[
                {max: 50, message: '超出价格的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col xs={12}><Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }}
            label="课程介绍"
            name="zzab09"
            rules={[
            ]}
          >
            <Input.TextArea rows={5} />
          </Form.Item></Col>
          <Col xs={12}><Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }}
            label="注意事项"
            name="zzab10"
            rules={[
            ]}
          >
            <Input.TextArea rows={5} />
          </Form.Item></Col>
          <Col><Form.Item
            label="图片"
            name="zzab11"
            rules={[
                {max: 100, message: '超出图片的字数:100!'},
            ]}
          >
            <UploadField subPath="Upload/Picture/zzab" listType="picture" accept="image/*" />
          </Form.Item></Col>
          <Col><Form.Item
            label="状态"
            name="zzab12"
            rules={[
            ]}
          >
            <StateInput />
          </Form.Item></Col>
        </Row></Form>
      </div>
      {/* <div>
        <h5>附件</h5>
        <Upload ref={upload} tableName="zzab" tableId={data.zzab01} showFileName />
      </div>*/}
    </UpdateDialog>
  )
};

export default ZzabUpdateDialog;
