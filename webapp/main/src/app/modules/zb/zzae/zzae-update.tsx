import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import {Form,Input,InputNumber,DatePicker} from 'antd';
import {Row, Col} from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzae';
import useZzae from './zzae-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ZzaeUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const {get,update,onDialogClose,isNew} = useZzae();
  // const upload = useRef<any>();

  useEffect(()=>{
    if (isNew()) {
      setData({});
    } else {
      get().then(res=>{
        if(res.data.zzae08)
            res.data.zzae08 = moment(res.data.zzae08);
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
    <UpdateDialog title="找搭子" onClose={onDialogClose} saveMethod={saveMethod} >
      <div>
        <Form form={form} {...layout} initialValues={data} ><Row xs={2}>
          <Col><Form.Item
            label="运动类型"
            name="zzae02"
            rules={[
                {max: 50, message: '超出运动类型的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="标题"
            name="zzae03"
            rules={[
                {max: 100, message: '超出标题的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="内容"
            name="zzae04"
            rules={[
                {max: 200, message: '超出内容的字数:200!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="坐标x"
            name="zzae05"
            rules={[
                {max: 50, message: '超出坐标x的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="坐标y"
            name="zzae06"
            rules={[
                {max: 50, message: '超出坐标y的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="地址"
            name="zzae07"
            rules={[
                {max: 200, message: '超出地址的字数:200!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="时间"
            name="zzae08"
            rules={[
            ]}
          >
            <DatePicker />
          </Form.Item></Col>
          <Col><Form.Item
            label="人数"
            name="zzae09"
            rules={[
                {max: 50, message: '超出人数的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="运动水平"
            name="zzae10"
            rules={[
                {max: 50, message: '超出运动水平的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="注意事项"
            name="zzae11"
            rules={[
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="图片"
            name="zzae12"
            rules={[
                {max: 100, message: '超出图片的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="状态"
            name="zzae13"
            rules={[
            ]}
          >
            <StateInput />
          </Form.Item></Col>
        </Row></Form>
      </div>
      {/* <div>
        <h5>附件</h5>
        <Upload ref={upload} tableName="zzae" tableId={data.zzae01} showFileName />
      </div>*/}
    </UpdateDialog>
  )
};

export default ZzaeUpdateDialog;
