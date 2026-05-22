import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, message, Button } from 'antd';
import { Row, Col } from 'reactstrap';
import {
  UpdateDialog,
  useTable,
  StateInput,
  Upload,
  DictionarySelecter,
  UploadField,
  PopupSelecter,
  DictionaryText,
  ListInput,
} from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './router';
import useRouter from './router-hooks';
import MarkerSelector from 'app/component/popup/marker-selector';
import { isEmpty } from 'lodash';
import MdEditor from 'app/component/markdown-editor';
import { toast } from 'react-toastify';
import Material from 'app/component/material';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const RouterUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useRouter();
  // const upload = useRef<any>();
  const listInput = useRef<any>();
  const [listValue, setListValue] = useState<any[]>([]);
  const [router, setRouter] = useState<any>();
  const material = useRef<any>();
  const listInputMarker = useRef<any>();
  const [listValueMarker, setListValueMarker] = useState<any[]>([]);
  const [marker, setMarker] = useState<any>();

  useEffect(() => {
    if (isNew()) {
      setData({
        status: true,
      });
    } else {
      get().then(res => {
        setData({
          ...res.data,
          status: res.data.status === 1 ? true : false,
        });
        setListValue(JSON.parse(res.data.polyline));
        setListValueMarker(
          res.data.markers.map((d, index) => {
            d.px = index + 1;
            return d;
          })
        );
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      // if (!upload.current.isDone()) {
      //   return false;
      // }
      const polyline = router.data.map((d, index) => {
        d.id = index + 1;
        return d;
      });
      const values = await form.validateFields();
      values.polyline = polyline.length > 0 ? JSON.stringify(polyline) : null;
      if (values.status != null) {
        values.status = values.status === true ? 1 : 0;
      } else {
        values.status = data.status === true ? 1 : 0;
      }
      let markerList = null;
      if (marker.data.length > 0) {
        if (!listInputMarker.current.validate()) {
          return;
        }
        const markerData = marker.data.sort((a, b) => {
          return a.px - b.px;
        });
        markerList = '[' + markerData.map(d => d.id).toString() + ']';
      }
      await update({
        ...data,
        ...values,
        markerList,
        //  file: upload.current.getData(),
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };

  const columns = [
    {
      title: '经度',
      dataIndex: 'lng',
      input: () => <Input />,
    },
    {
      title: '纬度',
      dataIndex: 'lat',
      input: () => <Input />,
    },
  ];

  const handelListChange = useCallback(e => {
    setRouter(e);
  }, []);

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  const columnsMarker = [
    {
      title: 'id',
      dataIndex: 'id',
      input(text, record) {
        return <span>{text}</span>;
      },
    },
    {
      title: '名称',
      dataIndex: 'name',
      input(text, record) {
        return <span>{text}</span>;
      },
    },
    {
      title: '排序',
      dataIndex: 'px',
      required: true,
      input: () => <InputNumber />,
    },
  ];

  const handelListChangeMarker = useCallback(e => {
    setMarker(e);
  }, []);

  return (
    <UpdateDialog title="线路" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item label="名称" name="name" rules={[{ max: 100, message: '超出名称的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="注解"
                name="desc"
                rules={[{ max: 100, message: '超出 注解的字数:100!' }]}
              >
                <Input.TextArea rows={10} />
              </Form.Item>
            </Col>
            {/*<Col>
              <Form.Item label="英文注解 " name="descEn" rules={[{ max: 100, message: '超出中文注解 的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>*/}
            <Col>
              <Form.Item label="英文名称" name="nameEn" rules={[{ max: 100, message: '超出英文名称的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="序列" name="orderNum" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="图片" name="photo" rules={[]}>
                <UploadField subPath="Upload/Picture/router" listType="picture" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="主页列表图片" name="photoList" rules={[]}>
                <UploadField subPath="Upload/Picture/router" listType="picture" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="时长" name="timeLong" rules={[{ max: 100, message: '超出时长的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="距离" name="distance" rules={[{ max: 100, message: '超出距离的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="是否外link" name="isOutLink" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="link" name="outLink" rules={[{ max: 100, message: '超出link的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="内容" name="content" rules={[{ max: 100, message: '超出内容的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="status" rules={[]}>
                <StateInput />
              </Form.Item>
            </Col>
            {/*<Col><Form.Item
            label="状态"
            name="status"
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
          </Form.Item></Col>
          <Col><Form.Item
            label="时间"
            name="createTime"
            rules={[
                {max: 100, message: '超出时间的字数:100!'},
            ]}
          >
            <Input />
          </Form.Item></Col>*/}
            {/*<Col>
              <Form.Item label="景点标记点" name="markerList" rules={[]}>
                <PopupSelecter>
                  <MarkerSelector />
                </PopupSelecter>
              </Form.Item>
            </Col>*/}
          </Row>
          <div>
            <PopupSelecter
              value={JSON.stringify(listValueMarker)}
              onChange={d =>
                setListValueMarker(
                  d
                    ? JSON.parse(d).map((e, index) => {
                        e.px = index + 1;
                        return e;
                      })
                    : []
                )
              }
            >
              <MarkerSelector returnRecord={true} />
            </PopupSelecter>
            <h5 style={{ marginTop: '10px' }}>景点标记点</h5>
            <ListInput
              columns={columnsMarker}
              value={listValueMarker}
              rowKey="id"
              ref={listInputMarker}
              onChange={handelListChangeMarker}
              canAdd={false}
              canDelete={false}
              style={{ marginTop: '10px' }}
              type={listValue.length === 0 ? 'text' : 'input'}
            />
          </div>
          <div style={{ marginTop: '20px' }}>
            <h5>线路</h5>
            <ListInput
              columns={columns}
              value={listValue}
              rowKey="id"
              ref={listInput}
              onChange={handelListChange}
              style={{ marginTop: '10px' }}
            />
          </div>
        </Form>
      </div>
      {/* <div>
        <h5>附件</h5>
        <Upload ref={upload} tableName="router" tableId={data.id} showFileName />
      </div>*/}
      <Material ref={material} id={props.match.params.id} type="2" tableName="router" />
    </UpdateDialog>
  );
};

export default RouterUpdateDialog;
