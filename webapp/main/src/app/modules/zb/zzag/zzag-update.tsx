import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import {Form,Input,InputNumber,DatePicker} from 'antd';
import {Row, Col} from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzag';
import useZzag from './zzag-hooks';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ZzagUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const {get,update,onDialogClose,isNew} = useZzag();
  // const upload = useRef<any>();

  useEffect(()=>{
    if (isNew()) {
      setData({});
    } else {
      get().then(res=>{
        if(res.data.zzag06)
            res.data.zzag06 = moment(res.data.zzag06);
        if(res.data.zzag07)
            res.data.zzag07 = moment(res.data.zzag07);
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
    <UpdateDialog title="赛事活动" onClose={onDialogClose} saveMethod={saveMethod} >
      <div>
        <Form form={form} {...layout} initialValues={data} ><Row xs={2}>
          <Col><Form.Item
            label="标题名称"
            name="zzag02"
            rules={[
                {max: 100, message: '超出标题名称的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="坐标x"
            name="zzag03"
            rules={[
                {max: 50, message: '超出坐标x的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="坐标y"
            name="zzag04"
            rules={[
                {max: 50, message: '超出坐标y的字数:50!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="地址"
            name="zzag05"
            rules={[
                {max: 200, message: '超出地址的字数:200!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="活动开始日期"
            name="zzag06"
            rules={[
            ]}
          >
            <DatePicker />
          </Form.Item></Col>
          <Col><Form.Item
            label="活动结束日期"
            name="zzag07"
            rules={[
            ]}
          >
            <DatePicker />
          </Form.Item></Col>
          <Col><Form.Item
            label="详情介绍"
            name="zzag08"
            rules={[
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="成绩查询"
            name="zzag09"
            rules={[
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="往期精彩"
            name="zzag10"
            rules={[
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="图片"
            name="zzag11"
            rules={[
                {max: 100, message: '超出图片的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="状态"
            name="zzag12"
            rules={[
            ]}
          >
            <StateInput />
          </Form.Item></Col>
        </Row></Form>
      </div>
      {/* <div>
        <h5>附件</h5>
        <Upload ref={upload} tableName="zzag" tableId={data.zzag01} showFileName />
      </div>*/}
    </UpdateDialog>
  )
};

export default ZzagUpdateDialog;
