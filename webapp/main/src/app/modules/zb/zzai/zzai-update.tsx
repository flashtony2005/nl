import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import {Form,Input,InputNumber,DatePicker} from 'antd';
import {Row, Col} from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzai';
import useZzai from './zzai-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ZzaiUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const {get,update,onDialogClose,isNew} = useZzai();
  // const upload = useRef<any>();

  useEffect(()=>{
    if (isNew()) {
      setData({});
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
    <UpdateDialog title="企业简介" onClose={onDialogClose} saveMethod={saveMethod} >
      <div>
        <Form form={form} {...layout} initialValues={data} ><Row xs={2}>
          <Col><Form.Item
            label="主键ID"
            name="zzai01"
            rules={[
                {required: true, message: '请输入主键ID!'},
            ]}
          >
            <InputNumber style={{width: '100%'}} />
          </Form.Item></Col>
          <Col><Form.Item
            label="企业名称"
            name="zzai02"
            rules={[
                {max: 100, message: '超出企业名称的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="坐标x"
            name="zzai03"
            rules={[
                {max: 50, message: '超出坐标x的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="坐标y"
            name="zzai04"
            rules={[
                {max: 50, message: '超出坐标y的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="地址"
            name="zzai05"
            rules={[
                {max: 200, message: '超出地址的字数:200!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="宣传标语"
            name="zzai06"
            rules={[
                {max: 500, message: '超出宣传标语的字数:500!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="企业介绍"
            name="zzai07"
            rules={[
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="师资力量"
            name="zzai08"
            rules={[
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="荣誉资质"
            name="zzai09"
            rules={[
            ]}
          >
            <Input />
          </Form.Item></Col>
        </Row></Form>
      </div>
      {/* <div>
        <h5>附件</h5>
        <Upload ref={upload} tableName="zzai" tableId={data.zzai01} showFileName />
      </div>*/}
    </UpdateDialog>
  )
};

export default ZzaiUpdateDialog;
