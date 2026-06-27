import React, { useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Button, Modal } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzai';
import useZzai from './zzai-hooks';
import { toast } from 'react-toastify';
import MdEditor from 'app/component/markdown-editor';
import Material from 'app/component/material';
import HtmlEditor from 'app/component/html-editor';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ZzaiUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzai();
  // const upload = useRef<any>();
  const [isModalVisible, setIsModalVisible] = useState<any>(false);
  const [loading, setLoading] = useState<any>(true);
  const material = useRef<any>();

  useEffect(() => {
    if (isNew()) {
      setData({});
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
    setData({ ...data, zzai03: form.getFieldValue('lat'), zzai04: form.getFieldValue('lng'), zzai05: form.getFieldValue('address') });
    form.setFieldsValue({
      zzai05: form.getFieldValue('address'),
    });
    setIsModalVisible(false);
  };

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  return (
    <UpdateDialog title="企业简介" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item label="企业名称" name="zzai02" rules={[{ max: 100, message: '超出企业名称的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标x">{data.zzai03}</Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标y">{data.zzai04}</Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="地址"
                name="zzai05"
                rules={[{ max: 200, message: '超出地址的字数:200!' }]}
              >
                <Input
                  suffix={
                    <Button type="primary" onClick={() => showMap(data.zzai03, data.zzai04)}>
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
              <Form.Item label="联系电话" name="zzai10" rules={[{ max: 50, message: '超出联系电话的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="宣传标语"
                name="zzai06"
                rules={[{ max: 500, message: '超出宣传标语的字数:500!' }]}
              >
                <Input.TextArea rows={5} />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="企业介绍" name="zzai07" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzai" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="师资力量" name="zzai08" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzai" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="荣誉资质" name="zzai09" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzai" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
      {/* <div>
        <h5>附件</h5>
        <Upload ref={upload} tableName="zzai" tableId={data.zzai01} showFileName />
      </div>*/}
      <Material ref={material} id={props.match.params.id} type="2" tableName="zzai" />
    </UpdateDialog>
  );
};

export default ZzaiUpdateDialog;
