import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const material = useRef<any>();

  // 持久缓存地图、标记实例，全局复用
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const win: any = window;

  useEffect(() => {
    if (isNew()) {
      setData({});
      form.resetFields();
    } else {
      get().then(res => {
        setData(res.data);
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      const values = await form.validateFields();
      await update({
        ...data,
        ...values,
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };

  /** 公共打点逻辑：放置标记 + 回填经纬度 + 逆地理解析地址 */
  const setMapPoint = useCallback(
    (lngVal: string | number, latVal: string | number) => {
      const lng = Number(lngVal);
      const lat = Number(latVal);
      if (isNaN(lng) || isNaN(lat)) return;

      const point = new win.BMapGL.Point(lng, lat);
      const map = mapRef.current;
      if (!map) return;

      // 移除旧标记
      if (markerRef.current) map.removeOverlay(markerRef.current);
      markerRef.current = new win.BMapGL.Marker(point);
      map.addOverlay(markerRef.current);
      map.centerAndZoom(point, 16);
      map.resize();

      // 回填经纬度至表单临时字段
      form.setFieldsValue({
        lng: lng.toFixed(6),
        lat: lat.toFixed(6),
      });

      // 根据坐标解析详细地址
      const geo = new win.BMapGL.Geocoder();
      geo.getLocation(point, result => {
        if (result?.address) {
          form.setFieldsValue({ address: result.address });
        }
      });
    },
    [form, win]
  );

  // 打开地图弹窗
  const showMap = (lat: string | number | null, lng: string | number | null) => {
    setIsModalVisible(true);
    setLoading(true);

    // 清空上次搜索结果
    const resultBox = document.getElementById('mapSearchResult');
    if (resultBox) resultBox.innerHTML = '';

    setTimeout(() => {
      const mapDom = document.getElementById('allmap');
      if (!mapDom) return;

      // 只初始化一次地图实例
      if (!mapRef.current) {
        mapRef.current = new win.BMapGL.Map('allmap');
      }
      const map = mapRef.current;
      map.clearOverlays();
      markerRef.current = null;

      // 存在历史坐标则定位，无坐标则获取浏览器定位
      if (lat == null || lng == null || lat === '' || lng === '') {
        const geoloc = new win.BMapGL.Geolocation();
        geoloc.getCurrentPosition(res => {
          setMapPoint(res.point.lng, res.point.lat);
          setLoading(false);
        });
      } else {
        setMapPoint(lng, lat);
        setLoading(false);
      }

      map.enableScrollWheelZoom(true);
      map.enableKeyboard(true);
      map.resize();

      // 先移除旧事件再绑定，防止重复绑定click
      const clickHandler = e => setMapPoint(e.latlng.lng, e.latlng.lat);
      map.removeEventListener('click', clickHandler);
      map.addEventListener('click', clickHandler);
    }, 700);
  };

  // 地址检索功能
  const searchAddress = (keyword: string) => {
    if (!keyword || !mapRef.current) return;
    const resultBox = document.getElementById('mapSearchResult');
    if (resultBox) resultBox.innerHTML = '';

    const localSearch = new win.BMapGL.LocalSearch(mapRef.current, {
      renderOptions: { map: mapRef.current, panel: 'mapSearchResult' },
      pageCapacity: 10,
      onMarkersSet: pois => {
        pois.forEach(item => {
          item.marker.addEventListener('click', () => {
            setMapPoint(item.point.lng, item.point.lat);
          });
        });
      },
    });
    localSearch.search(keyword);

    // 点击右侧列表地址选中点位
    setTimeout(() => {
      const panel = document.getElementById('mapSearchResult');
      if (!panel) return;
      panel.onclick = ev => {
        const target = ev.target.closest('.BMapGL_poi_item');
        if (!target) return;
        setMapPoint(target.dataset.lng, target.dataset.lat);
      };
    }, 300);
  };

  // 关闭地图弹窗
  const closeMapModal = () => {
    setIsModalVisible(false);
    if (mapRef.current) {
      mapRef.current.clearOverlays();
      markerRef.current = null;
    }
  };

  // 确认点位回填主表单真实字段
  const coordOk = () => {
    setData({
      ...data,
      zzai03: form.getFieldValue('lat'),
      zzai04: form.getFieldValue('lng'),
      zzai05: form.getFieldValue('address'),
    });
    form.setFieldsValue({
      zzai05: form.getFieldValue('address'),
    });
    closeMapModal();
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
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="企业名称"
                name="zzai02"
                rules={[{ max: 100, message: '超出企业名称的字数:100!' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标x">{data.zzai03 || '-'}</Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标y">{data.zzai04 || '-'}</Form.Item>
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

            {/* 统一样式地图弹窗 宽920px，布局和另外两个页面完全一致 */}
            <Modal
              title={
                <>
                  位置选择
                  {loading && <span style={{ color: 'red', marginLeft: 10 }}>(地图载入，请稍等)</span>}
                </>
              }
              onCancel={closeMapModal}
              visible={isModalVisible}
              onOk={coordOk}
              width={920}
            >
              <Input.Search
                placeholder="输入地址搜索地点"
                allowClear
                enterButton="搜索"
                onSearch={searchAddress}
                style={{ marginBottom: 12 }}
              />
              <div style={{ display: 'flex', gap: 12, height: '55vh' }}>
                <div id="allmap" style={{ flex: 1, height: '100%', border: '1px solid #e8e8e8' }}></div>
                <div id="mapSearchResult" style={{ width: 260, height: '100%', overflowY: 'auto', border: '1px solid #e8e8e8' }}></div>
              </div>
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
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="企业介绍" name="zzai07">
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzai" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="师资力量" name="zzai08">
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzai" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="荣誉资质" name="zzai09">
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzai" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
      <Material ref={material} id={props.match.params.id} type="2" tableName="zzai" />
    </UpdateDialog>
  );
};

export default ZzaiUpdateDialog;
