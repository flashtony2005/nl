import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Divider, Button, Modal } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, UploadField } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzah';
import useZzah from './zzah-hooks';
import { toast } from 'react-toastify';
import MdEditor from 'app/component/markdown-editor';
import Material from 'app/component/material';
import HtmlEditor from 'app/component/html-editor';
import axios from 'axios';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ZzahUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzah();
  const upload = useRef<any>();
  const uploadVideo = useRef<any>();
  const [isModalVisible, setIsModalVisible] = useState<any>(false);
  const [loading, setLoading] = useState<any>(true);
  const material = useRef<any>();

  useEffect(() => {
    if (isNew()) {
      axios.get(`zb/api/common/nextSort/zzah`, {}).then(res => {
        setData({
          zzah12: true,
          zzah15: (res && res.data) || 1,
        });
        form.resetFields();
      });
    } else {
      get().then(res => {
        setData(res.data.zzah);
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      if (!upload.current.isDone()) {
        return false;
      }
      const values = await form.validateFields();
      await update({
        zzah: {
          ...data,
          ...values,
          file: upload.current.getData(),
        },
        fileVideo: uploadVideo.current.getData(),
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };

  let map = null;
  const win: any = window;
  let c_marker = null;
  const showMap = (lat, lng) => {
    setIsModalVisible(true);
    setTimeout(function () {
      map = new win.BMapGL.Map('allmap'); // 创建Map实例

      if (lat == null) {
        const geoLocation = new win.BMapGL.Geolocation();
        geoLocation.getCurrentPosition(function (r) {
          map.centerAndZoom(new win.BMapGL.Point(r.point.lng, r.point.lat), 16); // 初始化地图,设置中心点坐标和地图级别
          c_marker = new win.BMapGL.Marker(new win.BMapGL.Point(r.point.lng, r.point.lat)); // 创建标注
          map.addOverlay(c_marker);
          form.setFieldsValue({
            lng: r.point.lng.toFixed(6),
            lat: r.point.lat.toFixed(6),
          });
          // 创建地理编码实例
          const myGeo = new win.BMapGL.Geocoder();
          // 根据坐标得到地址描述
          myGeo.getLocation(new win.BMapGL.Point(form.getFieldValue('lng'), form.getFieldValue('lat')), function (result) {
            if (result) {
              form.setFieldsValue({
                address: result.address,
              });
            }
          });
          setLoading(false);
        });
      } else {
        map.centerAndZoom(new win.BMapGL.Point(lng, lat), 16);
        c_marker = new win.BMapGL.Marker(new win.BMapGL.Point(lng, lat)); // 创建标注
        map.addOverlay(c_marker);
      }
      map.enableScrollWheelZoom(); //启动鼠标滚轮缩放地图
      map.enableKeyboard(); //启动键盘操作地图

      map.addEventListener('click', function (e) {
        if (c_marker !== null) {
          map.removeOverlay(c_marker);
        }
        c_marker = new win.BMapGL.Marker(new win.BMapGL.Point(e.latlng.lng, e.latlng.lat)); // 创建标注
        map.addOverlay(c_marker); // 将标注添加到地图中
        form.setFieldsValue({
          lng: e.latlng.lng.toFixed(6),
          lat: e.latlng.lat.toFixed(6),
        });
        // 创建地理编码实例
        const myGeo = new win.BMapGL.Geocoder();
        // 根据坐标得到地址描述
        myGeo.getLocation(new win.BMapGL.Point(form.getFieldValue('lng'), form.getFieldValue('lat')), function (result) {
          if (result) {
            form.setFieldsValue({
              address: result.address,
            });
          }
        });
      });
    }, 500);
  };

  const coordOk = () => {
    setData({ ...data, zzah03: form.getFieldValue('lat'), zzah04: form.getFieldValue('lng'), zzah05: form.getFieldValue('address') });
    form.setFieldsValue({
      zzah05: form.getFieldValue('address'),
    });
    setIsModalVisible(false);
  };

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  return (
    <UpdateDialog title="场地预约" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item label="标题" name="zzah02" rules={[{ max: 100, message: '超出标题的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item
                label="类型"
                name="zzah14"
                rules={[
                  { max: 50, message: '超出类型的字数:50!' },
                  { required: true, message: '请输入类型!' },
                ]}
              >
                <DictionarySelecter dictionary="zzah_zzah14" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标x">{data.zzah03}</Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标y">{data.zzah04}</Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="地址"
                name="zzah05"
                rules={[{ max: 200, message: '超出地址的字数:200!' }]}
              >
                <Input
                  suffix={
                    <Button type="primary" onClick={() => showMap(data.zzah03, data.zzah04)}>
                      选择位置
                    </Button>
                  }
                />
              </Form.Item>
            </Col>
            <Modal
              title={<div>位置{loading ? <span style={{ color: 'red', marginLeft: '10px' }}>(地图载入，请稍等)</span> : ''}</div>}
              onCancel={() => setIsModalVisible(false)}
              visible={isModalVisible}
              onOk={coordOk}
            >
              <div id="allmap" style={{ height: '55vh', marginTop: '10px' }}></div>
            </Modal>
            <Col>
              <Form.Item label="联系电话" name="zzah13" rules={[{ max: 200, message: '超出联系电话的字数:200!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="内容" name="zzah06" rules={[]}>
                <Input.TextArea rows={5} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="开放时间" name="zzah07" rules={[{ max: 100, message: '超出开放时间的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="封面图" name="zzah11" rules={[{ max: 100, message: '超出图片的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzah" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="排序" name="zzah15" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="zzah12" rules={[]}>
                <StateInput />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="场地介绍" name="zzah08" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzah" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="收费标准" name="zzah09" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzah" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="注意事项" name="zzah10" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzah" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>

      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={uploadVideo} tableName="zzahVideo" tableId={data.zzah01} showFileName />
      </div>
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={upload} tableName="zzahImage" tableId={data.zzah01} showFileName />
      </div>
      <Material ref={material} id={props.match.params.id} type="2" tableName="zzah" />
    </UpdateDialog>
  );
};

export default ZzahUpdateDialog;
