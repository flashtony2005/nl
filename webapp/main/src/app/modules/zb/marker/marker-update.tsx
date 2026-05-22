import React, { useState, useEffect, useRef, useMemo } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Button } from 'antd';
import { Row, Col } from 'reactstrap';
import {
  UpdateDialog,
  useTable,
  StateInput,
  Upload,
  DictionarySelecter,
  UploadField,
  PopupSelecter,
  UploadFieldImage,
} from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './marker';
import useMarker from './marker-hooks';
import ArticleCategorySelector, { ArticleCategorySelectorText } from 'app/component/popup/article-category-selector';
import Channel from 'app/modules/zb/channel/channel';
import ChannelSelector, { ChannelSelectorText } from 'app/component/popup/channel-selector';
import MarkerSelector from 'app/component/popup/marker-selector';
import MdEditor from 'app/component/markdown-editor';
import HtmlEditor from 'app/component/html-editor';
import { toast } from 'react-toastify';
import Material from 'app/component/material';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const MarkerUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useMarker();
  // const upload = useRef<any>();
  const material = useRef<any>();

  useEffect(() => {
    if (isNew()) {
      setData({
        status: true,
      });
    } else {
      get().then(res => {
        setData({
          ...res.data,
          status: res.data.status === '1' ? true : false,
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
      if (values.status != null) {
        values.status = values.status === true ? '1' : '0';
      } else {
        values.status = data.status === true ? '1' : '0';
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

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  return (
    <>
      <UpdateDialog title="标示点" onClose={onDialogClose} saveMethod={saveMethod}>
        <div>
          <Form form={form} {...layout} initialValues={data}>
            <Row xs={2}>
              {/*<Col><Form.Item
            label="管理员id"
            name="adminId"
            rules={[
            ]}
          >
            <InputNumber style={{width: '100%'}} />
          </Form.Item></Col>*/}
              <Col>
                <Form.Item label="名称" name="name" rules={[{ max: 100, message: '超出名称的字数:100!' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="英文名称 " name="nameEn" rules={[{ max: 100, message: '超出英文名称 的字数:100!' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col xs={12}>
                <Form.Item
                  labelCol={{ span: 3 }}
                  wrapperCol={{ span: 21 }}
                  label="摘要"
                  name="content"
                  rules={[]}
                  extra={
                    <Button type="primary" onClick={onMaterial} className="mt-2 mr-2">
                      素材
                    </Button>
                  }
                >
                  <Input.TextArea rows={5} />
                </Form.Item>
              </Col>
              <Col xs={12}>
                <Form.Item
                  labelCol={{ span: 3 }}
                  wrapperCol={{ span: 21 }}
                  label="注解"
                  name="descCn"
                  rules={[{ max: 2000, message: '超出注解的字数:2000!' }]}
                >
                  <MdEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="marker" />
                </Form.Item>
              </Col>
              <Col xs={12}>
                <Form.Item
                  labelCol={{ span: 3 }}
                  wrapperCol={{ span: 21 }}
                  label="英文注解 "
                  name="descEn"
                  rules={[{ max: 2000, message: '超出英文注解 的字数:2000!' }]}
                >
                  <MdEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="marker" />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="中文讲解" name="explainCn" rules={[{ max: 1000, message: '超出中文讲解的字数:1000!' }]}>
                  <UploadField subPath="Upload/Music/marker" listType="picture" accept=".mp3" />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="英文讲解" name="explainEn" rules={[{ max: 1000, message: '超出英文讲解的字数:1000!' }]}>
                  <UploadField subPath="Upload/Music/marker" listType="picture" accept=".mp3" />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="频道" rules={[]}>
                  {data.channelName}
                  <PopupSelecter onChange={d => setData({ ...data, channelId: d.id, channelName: d.name })}>
                    <ChannelSelector returnRecord={true} />
                  </PopupSelecter>
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="序列" name="orderNum" rules={[{ max: 10, message: '超出序列的字数:10!' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="图片" name="photo" rules={[]}>
                  <UploadField subPath="Upload/Picture/marker" listType="picture" />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="图片" name="photoList" rules={[]}>
                  <UploadField subPath="Upload/Picture/marker" listType="picture" />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="标签" name="tag" rules={[{ max: 1000, message: '超出标签的字数:1000!' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="纬度" name="lat" rules={[]}>
                  <InputNumber style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="经度" name="lng" rules={[]}>
                  <InputNumber style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="开放时间" name="openTime" rules={[{ max: 100, message: '超出开放时间的字数:100!' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="电话" name="phone" rules={[{ max: 100, message: '超出电话的字数:100!' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="地址" name="address" rules={[{ max: 100, message: '超出地址的字数:100!' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="是否外link" name="isOutLink" rules={[{ max: 100, message: '超出是否外link的字数:100!' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="link" name="outLink" rules={[{ max: 1000, message: '超出link的字数:1000!' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="状态" name="status" rules={[]}>
                  <StateInput />
                </Form.Item>
              </Col>
              {/* <Col><Form.Item
            label="是否删除"
            name="isDel"
            rules={[
                {max: 10, message: '超出是否删除的字数:10!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="时间"
            name="createTime"
            rules={[
                {max: 100, message: '超出时间的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="状态"
            name="status"
            rules={[
                {max: 10, message: '超出状态的字数:10!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="能否打卡"
            name="canDaka"
            rules={[
                {max: 10, message: '超出的字数:10!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="频道"
            name="channelName"
            rules={[
                {max: 100, message: '超出频道的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>
          <Col><Form.Item
            label="频道图示"
            name="channelPhoto"
            rules={[
                {max: 1000, message: '超出频道图示的字数:1000!'},
            ]}
          >
            <Input />
          </Form.Item></Col>*/}
            </Row>
          </Form>
        </div>
        {/* <div>
        <h5>附件</h5>
        <Upload ref={upload} tableName="marker" tableId={data.id} showFileName />
      </div>*/}
      </UpdateDialog>
      <Material ref={material} id={props.match.params.id} type="2" tableName="marker" />
    </>
  );
};

export default MarkerUpdateDialog;
