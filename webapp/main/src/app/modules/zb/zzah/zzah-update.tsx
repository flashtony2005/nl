import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const material = useRef<any>();

  // 持久化地图、标记实例，避免重复创建
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const win: any = window;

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

      // 回填经纬度至表单隐藏字段
      form.setFieldsValue({
        lng: lng.toFixed(6),
        lat: lat.toFixed(6),
      });

      // 逆地理编码获取详细地址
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

    // 清空上次搜索结果面板
    const resultBox = document.getElementById('mapSearchResult');
    if (resultBox) resultBox.innerHTML = '';

    setTimeout(() => {
      const mapDom = document.getElementById('allmap');
      if (!mapDom) return;

      // 仅首次初始化地图实例
      if (!mapRef.current) {
        mapRef.current = new win.BMapGL.Map('allmap');
      }
      const map = mapRef.current;
      map.clearOverlays();
      markerRef.current = null;

      // 存在历史坐标则定位，没有则获取当前位置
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
      zzah03: form.getFieldValue('lat'),
      zzah04: form.getFieldValue('lng'),
      zzah05: form.getFieldValue('address'),
    });
    form.setFieldsValue({
      zzah05: form.getFieldValue('address'),
    });
    closeMapModal();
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
              <Form.Item label="坐标x">{data.zzah03 || '-'}</Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标y">{data.zzah04 || '-'}</Form.Item>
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

            {/* 新版地图弹窗：搜索框 + 地图 + 搜索结果侧边栏 */}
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
              <Form.Item label="联系电话" name="zzah13" rules={[{ max: 200, message: '超出联系电话的字数:200!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="内容" name="zzah06">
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
              <Form.Item label="排序" name="zzah15">
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="zzah12">
                <StateInput />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="场地介绍" name="zzah08">
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzah" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="收费标准" name="zzah09">
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzah" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="注意事项" name="zzah10">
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
