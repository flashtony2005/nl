import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import {Form,Input,InputNumber,DatePicker} from 'antd';
import {Row, Col} from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzah';
import useZzah from './zzah-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ZzahUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const {get,update,onDialogClose,isNew} = useZzah();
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
    <UpdateDialog title="场地预约" onClose={onDialogClose} saveMethod={saveMethod} >
      <div>
        <Form form={form} {...layout} initialValues={data} ><Row xs={2}>
          <Col><Form.Item
            label="标题"
            name="zzah02"
            rules={[
                {max: 100, message: '超出标题的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="坐标x"
            name="zzah03"
            rules={[
                {max: 50, message: '超出坐标x的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="坐标y"
            name="zzah04"
            rules={[
                {max: 50, message: '超出坐标y的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="地址"
            name="zzah05"
            rules={[
                {max: 200, message: '超出地址的字数:200!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="内容"
            name="zzah06"
            rules={[
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="开放时间"
            name="zzah07"
            rules={[
                {max: 100, message: '超出开放时间的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="场地介绍"
            name="zzah08"
            rules={[
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="收费标准"
            name="zzah09"
            rules={[
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="注意事项"
            name="zzah10"
            rules={[
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="图片"
            name="zzah11"
            rules={[
                {max: 100, message: '超出图片的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="状态"
            name="zzah12"
            rules={[
            ]}
          >
            <StateInput />
          </Form.Item></Col>
        </Row></Form>
      </div>
      {/* <div>
        <h5>附件</h5>
        <Upload ref={upload} tableName="zzah" tableId={data.zzah01} showFileName />
      </div>*/}
    </UpdateDialog>
  )
};

export default ZzahUpdateDialog;
