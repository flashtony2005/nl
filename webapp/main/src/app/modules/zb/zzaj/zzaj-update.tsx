import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Button, Modal, Input as AntInput } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzaj';
import useZzaj from './zzaj-hooks';
import { toast } from 'react-toastify';
import MdEditor from 'app/component/markdown-editor';
import Material from 'app/component/material';
import HtmlEditor from 'app/component/html-editor';
import axios from 'axios';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

export const ZzajUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzaj();
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const material = useRef<any>();

  // 持久化地图、标记实例
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const win: any = window;

  useEffect(() => {
    if (isNew()) {
      axios.get(`zb/api/common/nextSort/zzaj`, {}).then(res => {
        setData({
          zzaj10: (res && res.data) || 1,
        });
        form.resetFields();
      });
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

  /** 公共打点逻辑：打点 + 回填经纬度 + 逆地址解析 */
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

      // 回填经纬度
      form.setFieldsValue({
        lng: lng.toFixed(6),
        lat: lat.toFixed(6),
      });

      // 逆地理编码解析地址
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

      // 仅初始化一次地图
      if (!mapRef.current) {
        mapRef.current = new win.BMapGL.Map('allmap');
      }
      const map = mapRef.current;
      map.clearOverlays();
      markerRef.current = null;

      // 存在历史坐标则定位，无则获取当前定位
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

      // 移除旧事件防止重复绑定
      const clickHandler = e => setMapPoint(e.latlng.lng, e.latlng.lat);
      map.removeEventListener('click', clickHandler);
      map.addEventListener('click', clickHandler);
    }, 700);
  };

  // 地址搜索功能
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

    // 点击搜索列表选中点位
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

  // 确认点位回填主表单
  const coordOk = () => {
    setData({
      ...data,
      zzaj03: form.getFieldValue('lat'),
      zzaj04: form.getFieldValue('lng'),
      zzaj05: form.getFieldValue('address'),
    });
    form.setFieldsValue({
      zzaj05: form.getFieldValue('address'),
    });
    closeMapModal();
  };

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  return (
    <UpdateDialog title="场地建设" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="名称"
                name="zzaj02"
                rules={[{ max: 100, message: '超出名称的字数:100!' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标x">{data.zzaj03 || '-'}</Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标y">{data.zzaj04 || '-'}</Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="地址"
                name="zzaj05"
                rules={[{ max: 200, message: '超出地址的字数:200!' }]}
              >
                <Input
                  suffix={
                    <Button type="primary" onClick={() => showMap(data.zzaj03, data.zzaj04)}>
                      选择位置
                    </Button>
                  }
                />
              </Form.Item>
            </Col>

            {/* 新版地图弹窗：搜索框+地图+结果侧边栏，和另外两个页面样式统一 */}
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
              <AntInput.Search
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
              <Form.Item label="联系电话" name="zzaj08" rules={[{ max: 200, message: '超出联系电话的字数:200!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="球场建设" name="zzaj06">
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzaj" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="工程展示" name="zzaj07">
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzaj" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
      <Material ref={material} id={props.match.params.id} type="2" tableName="zzaj" />
    </UpdateDialog>
  );
};

export default ZzajUpdateDialog;
