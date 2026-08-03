import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Button, Modal, message, Divider } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, UploadField, ListInput, PopupSelecter } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzac';
import useZzac from './zzac-hooks';
import MdEditor from 'app/component/markdown-editor';
import { toast } from 'react-toastify';
import Material from 'app/component/material';
import { isEmpty } from 'lodash';
import ZzahSelector from 'app/component/popup/zzah-selector';
import HtmlEditor from 'app/component/html-editor';
import axios from 'axios';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
const columnsZzah = [
  {
    title: '标题',
    dataIndex: 'zzah02',
    input: text => <div>{text}</div>,
  },
  {
    title: '地址',
    dataIndex: 'zzah05',
    input: text => <div>{text}</div>,
  },
  {
    title: '电话',
    dataIndex: 'zzah13',
    input: text => <div>{text}</div>,
  },
  {
    title: '排序',
    dataIndex: 'px',
    required: true,
    width: 80,
    input: () => <InputNumber />,
  },
];
export const ZzacUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzac();
  const upload = useRef<any>();
  const uploadVideo = useRef<any>();
  const [isModalVisible, setIsModalVisible] = useState<any>(false);
  const [loading, setLoading] = useState<any>(true);
  const material = useRef<any>();
  const listInputZzah = useRef<{ validate: () => boolean }>();
  const [listValueZzah, setListValueZzah] = useState<any[]>([]);
  const [dictsZzah, setDictsZzah] = useState<any>();

  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    if (isNew()) {
      axios.get(`zb/api/common/nextSort/zzac`, {}).then(res => {
        setData({
          zzac13: true,
          zzac15: (res && res.data) || 1,
        });
        form.resetFields();
      });
    } else {
      get().then(res => {
        const zzab = res.data.zzac;
        setData(zzab);
        setListValueZzah(res.data.zzahMapList ? res.data.zzahMapList : []);
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  // 统一打点赋值，兼容字符串/数字，防止 toFixed 报错
  const setPointAndAddress = useCallback(
    (lngVal: number | string, latVal: number | string) => {
      const win: any = window;
      const lng = Number(lngVal) || 0;
      const lat = Number(latVal) || 0;
      const point = new win.BMapGL.Point(lng, lat);

      if (markerRef.current) {
        mapRef.current.removeOverlay(markerRef.current);
      }
      markerRef.current = new win.BMapGL.Marker(point);
      mapRef.current.addOverlay(markerRef.current);
      mapRef.current.centerAndZoom(point, 16);
      mapRef.current.resize();

      form.setFieldsValue({
        lng: lng.toFixed(6),
        lat: lat.toFixed(6),
      });

      const myGeo = new win.BMapGL.Geocoder();
      myGeo.getLocation(point, function (result) {
        if (result) {
          form.setFieldsValue({
            address: result.address,
          });
        }
      });
    },
    [form]
  );

  const saveMethod = async () => {
    try {
      if (!upload.current.isDone()) {
        return false;
      }
      const values = await form.validateFields();
      await update({
        zzac: {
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

  const handelListChangeZzah = useCallback(
    e => {
      setDictsZzah(e);
    },
    [setDictsZzah]
  );

  const win: any = window;

  const showMap = (lat, lng) => {
    setIsModalVisible(true);
    setLoading(true);

    // 打开弹窗先清空右侧搜索结果面板，解决上次残留
    const resultBox = document.getElementById('results');
    if (resultBox) resultBox.innerHTML = '';

    setTimeout(function () {
      const mapDom = document.getElementById('allmap');
      if (!mapDom) return;

      // 只在没有地图实例的时候初始化
      if (!mapRef.current) {
        mapRef.current = new win.BMapGL.Map('allmap');
      }
      const map = mapRef.current;
      map.clearOverlays();
      markerRef.current = null;

      if (lat == null || lng == null) {
        const geoLocation = new win.BMapGL.Geolocation();
        geoLocation.getCurrentPosition(function (r) {
          setPointAndAddress(r.point.lng, r.point.lat);
          setLoading(false);
        });
      } else {
        setPointAndAddress(lng, lat);
        setLoading(false);
      }

      map.enableScrollWheelZoom();
      map.enableKeyboard();
      map.resize();

      // 移除旧监听再绑定，避免多次绑定
      const mapClickHandler = e => {
        setPointAndAddress(e.latlng.lng, e.latlng.lat);
      };
      map.removeEventListener('click', mapClickHandler);
      map.addEventListener('click', mapClickHandler);
    }, 800);
  };

  const onSearch = (value: string) => {
    if (!value || !mapRef.current) return;
    const map = mapRef.current;
    // 每次搜索前清空旧结果
    const resultBox = document.getElementById('results');
    if (resultBox) resultBox.innerHTML = '';

    const local = new win.BMapGL.LocalSearch(map, {
      renderOptions: { map, panel: 'results' },
      pageCapacity: 10,
      onMarkersSet: pois => {
        pois.forEach(poi => {
          poi.marker.addEventListener('click', () => {
            setPointAndAddress(poi.point.lng, poi.point.lat);
          });
        });
      },
    });
    local.search(value);

    setTimeout(() => {
      const resultPanel = document.getElementById('results');
      if (!resultPanel) return;
      resultPanel.onclick = function (e) {
        const target = e.target as HTMLElement;
        const itemDom = target.closest('.BMapGL_poi_item');
        if (!itemDom) return;
        const lng = itemDom.dataset.lng;
        const lat = itemDom.dataset.lat;
        setPointAndAddress(lng, lat);
      };
    }, 300);
  };

  // 关闭弹窗统一清理标记，保留地图实例
  const closeModal = () => {
    setIsModalVisible(false);
    if (mapRef.current) {
      mapRef.current.clearOverlays();
      markerRef.current = null;
    }
  };

  const coordOk = () => {
    const lat = form.getFieldValue('lat') ?? '';
    const lng = form.getFieldValue('lng') ?? '';
    const address = form.getFieldValue('address') ?? '';
    setData({
      ...data,
      zzac04: lat,
      zzac05: lng,
      zzac06: address,
    });
    form.setFieldsValue({
      zzac06: address,
    });
    closeModal();
  };

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  return (
    <UpdateDialog title="农场研学" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={{ ...data, lng: '', lat: '', address: '' }}>
          <Row xs={2}>
            <Col>
              <Form.Item
                label="项目分类"
                name="zzac02"
                rules={[
                  { max: 50, message: '超出项目分类的字数:50!' },
                  { required: true, message: '请输入项目分类!' },
                ]}
              >
                <DictionarySelecter dictionary="xmfl" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item
                label="项目主题"
                name="zzac03"
                rules={[
                  { max: 200, message: '超出项目主题的字数:200!' },
                  { required: true, message: '请输入项目主题!' },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标x" rules={[]}>
                {data.zzac04 ?? ''}
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标y" rules={[]}>
                {data.zzac05 ?? ''}
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="地址"
                name="zzac06"
                rules={[{ max: 200, message: '超出地址的字数:200!' }]}
              >
                <Input
                  suffix={
                    <Button type="primary" onClick={() => showMap(data.zzac04, data.zzac05)}>
                      选择位置
                    </Button>
                  }
                />
              </Form.Item>
            </Col>
            <Modal
              title={<div>位置{loading ? <span style={{ color: 'red', marginLeft: '10px' }}>(地图载入，请稍等)</span> : ''}</div>}
              onCancel={closeModal}
              visible={isModalVisible}
              onOk={coordOk}
              width={900}
            >
              <Input.Search placeholder="输入地址搜索，点击结果选中坐标" onSearch={onSearch} allowClear />
              <div style={{ display: 'flex', gap: '10px', marginTop: 10 }}>
                <div id="allmap" style={{ flex: 1, height: '55vh' }}></div>
                <div id="results" style={{ width: 260, height: '55vh', overflowY: 'auto', border: '1px solid #eee' }}></div>
              </div>
            </Modal>
            <Col>
              <Form.Item label="适合人群" name="zzac07" rules={[{ max: 100, message: '超出适合人群的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="价格" name="zzac08" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="封面图" name="zzac12" rules={[{ max: 100, message: '超出封面图的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzac" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="排序" name="zzac15" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="zzac13" rules={[]}>
                <StateInput />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="行程安排" name="zzac09" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzac" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="亮点介绍" name="zzac10" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzac" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="安全保障" name="zzac11" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzac" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>

      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={uploadVideo} tableName="zzacVideo" tableId={data.zzac01} showFileName />
      </div>
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={upload} tableName="zzacImage" tableId={data.zzac01} showFileName />
      </div>

      <Material ref={material} id={props.match.params.id} type="2" tableName="zzac" />
    </UpdateDialog>
  );
};

export default ZzacUpdateDialog;
